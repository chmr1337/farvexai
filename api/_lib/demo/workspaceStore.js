'use strict';

/**
 * Where demo workspaces live: one Redis key per sign-in (24 h TTL), a short
 * per-workspace lock so two requests cannot overwrite each other, and the
 * live-reading counters (15 per workspace, DEMO_DAILY_READS per UTC day).
 */

const crypto = require('crypto');
const store = require('../store.js');

const WORKSPACE_TTL_SECONDS = 86400;
const MAX_LIVE_READS = 15;
const DEFAULT_DAILY_READS = 50;
const DAILY_KEY_TTL_SECONDS = 172800;
const LOCK_TTL_MS = 15000;
const MAX_WORKSPACE_BYTES = 1000000;
const MAX_SIGNINS_PER_IP_HOUR = 10;
const DEFAULT_DAILY_SIGNINS = 200;

let lockAttempts = 20;
let lockDelayMs = 150;

class StoreError extends Error {
  // code: workspace_expired | busy | workspace_full
  constructor(code) {
    super(code);
    this.name = 'StoreError';
    this.code = code;
  }
}

const wsKey = (id) => `farvex:demo:ws:${id}`;
const lockKey = (id) => `farvex:demo:lock:${id}`;
const dailyKey = () => `farvex:demo:reads:${new Date().toISOString().slice(0, 10)}`;

const signinsKey = () => `farvex:demo:signins:${new Date().toISOString().slice(0, 10)}`;
const ipSigninsKey = (ip) => `farvex:demo:signins:ip:${ip}:${new Date().toISOString().slice(0, 13)}`;

function dailySigninLimit() {
  const n = parseInt(process.env.DEMO_DAILY_SIGNINS, 10);
  return Number.isInteger(n) && n >= 0 ? n : DEFAULT_DAILY_SIGNINS;
}

function dailyLimit() {
  const n = parseInt(process.env.DEMO_DAILY_READS, 10);
  return Number.isInteger(n) && n >= 0 ? n : DEFAULT_DAILY_READS;
}

async function loadWorkspace(id) {
  const raw = await store.command('GET', wsKey(id));
  if (!raw) return null;
  try {
    const ws = JSON.parse(raw);
    if (ws && typeof ws === 'object' && !Array.isArray(ws)) {
      if (typeof ws.expiresAt === 'number' && ws.expiresAt <= Date.now()) return null;
      return ws;
    }
  } catch {
    // fall through
  }
  // Log nothing from the stored text. The prospect can only sign in again.
  console.error('[FARVEX DEMO] corrupt workspace');
  return null;
}

/** Saves with the expiry fixed at sign-in (ws.expiresAt, as the time left in PX): a save never extends the 24 hours. */
async function saveWorkspace(ws) {
  const json = JSON.stringify(ws);
  if (Buffer.byteLength(json) > MAX_WORKSPACE_BYTES) throw new StoreError('workspace_full');
  let expiry = ['EX', WORKSPACE_TTL_SECONDS];
  if (typeof ws.expiresAt === 'number') {
    const left = Math.floor(ws.expiresAt - Date.now());
    if (left <= 0) throw new StoreError('workspace_expired');
    expiry = ['PX', left];
  }
  await store.command('SET', wsKey(ws.id), json, ...expiry);
}

async function deleteWorkspace(id) {
  await store.command('DEL', wsKey(id));
}

/**
 * Counts one successful sign-in against this address's hourly cap and today's total. Returns false when either
 * cap is used up. Only call it after the passcode was correct.
 */
async function reserveSignin(ip) {
  const ipKey = ipSigninsKey(ip);
  const [ipCount] = await store.transaction([['INCR', ipKey], ['EXPIRE', ipKey, 3600]]);
  if (Number(ipCount) > MAX_SIGNINS_PER_IP_HOUR) return false;
  const key = signinsKey();
  const [count] = await store.transaction([['INCR', key], ['EXPIRE', key, DAILY_KEY_TTL_SECONDS]]);
  return Number(count) <= dailySigninLimit();
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function readsLeft(ws) {
  const used = Number(await store.command('GET', dailyKey())) || 0;
  return Math.max(0, Math.min(MAX_LIVE_READS - ws.liveReads, dailyLimit() - used));
}

async function acquireLock(id) {
  const token = crypto.randomBytes(16).toString('hex');
  for (let i = 0; i < lockAttempts; i++) {
    if ((await store.command('SET', lockKey(id), token, 'NX', 'PX', LOCK_TTL_MS)) === 'OK') return token;
    if (i < lockAttempts - 1) await sleep(lockDelayMs);
  }
  throw new StoreError('busy');
}

// GET then DEL is not atomic; the 15 s expiry is the safety net for this demo.
async function releaseLock(id, token) {
  try {
    if ((await store.command('GET', lockKey(id))) === token) await store.command('DEL', lockKey(id));
  } catch (err) {
    console.error('[FARVEX DEMO] Could not release a workspace lock:', err.message);
  }
}

/**
 * Loads the workspace under its lock, runs fn(ws), saves it and unlocks.
 * Nothing is saved when fn throws. Returns { ws, result }.
 */
async function updateWorkspace(id, fn) {
  const token = await acquireLock(id);
  try {
    const ws = await loadWorkspace(id);
    if (!ws) throw new StoreError('workspace_expired');
    const result = await fn(ws);
    await saveWorkspace(ws);
    return { ws, result };
  } finally {
    await releaseLock(id, token);
  }
}

/**
 * Reserves one live reading before the model is called: under the lock, checks this workspace's 15 and
 * today's total, then counts it on the workspace. A failed model call keeps the reservation.
 */
async function reserveLiveRead(id) {
  const { result } = await updateWorkspace(id, async (ws) => {
    if (ws.liveReads >= MAX_LIVE_READS) return false;
    const key = dailyKey();
    const [count] = await store.transaction([['INCR', key], ['EXPIRE', key, DAILY_KEY_TTL_SECONDS]]);
    if (Number(count) > dailyLimit()) return false;
    ws.liveReads += 1;
    return true;
  });
  return result;
}

function _setLockRetry(attempts, delayMs) {
  lockAttempts = attempts;
  lockDelayMs = delayMs;
}

module.exports = {
  MAX_LIVE_READS, StoreError, loadWorkspace, saveWorkspace, deleteWorkspace, reserveSignin, reserveLiveRead, readsLeft, updateWorkspace, _setLockRetry,
};
