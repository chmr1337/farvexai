'use strict';

const crypto = require('crypto');
const { promisify } = require('util');
const store = require('./store.js');

const scrypt = promisify(crypto.scrypt);

const PASSCODE_KEY = 'farvex:admin:passcode';
const FAILS_KEY_PREFIX = 'farvex:admin:fails:';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 15 * 60;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const MIN_PASSCODE_LENGTH = 8;
const MAX_PASSCODE_LENGTH = 256;

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest();
}

function safeEqual(a, b) {
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim().slice(0, 64);
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) return realIp.trim().slice(0, 64);
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

/** The session token from "Authorization: Bearer <payload>.<signature>", or null when absent or malformed. */
function bearerToken(req) {
  const match = /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i.exec(String(req.headers.authorization || ''));
  return match ? match[1] : null;
}

/**
 * The active passcode. One saved from the dashboard ("Change passcode") is stored
 * in Redis and wins; otherwise the ADMIN_PASSCODE environment variable is used.
 * Deleting the farvex:admin:passcode key in Upstash falls back to ADMIN_PASSCODE.
 */
async function getPasscodeRecord() {
  const raw = await store.command('GET', PASSCODE_KEY);
  if (raw) {
    try {
      const saved = JSON.parse(raw);
      if (saved && typeof saved.salt === 'string' && typeof saved.hash === 'string') {
        return { source: 'dashboard', salt: saved.salt, hash: saved.hash };
      }
    } catch {
      // Unreadable record: fall back to the environment passcode.
    }
  }
  // Trimmed: a newline pasted into the Vercel env var UI would otherwise make sign-in impossible.
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  return envPasscode ? { source: 'env', passcode: envPasscode } : null;
}

async function verifyPasscode(record, candidate) {
  if (typeof candidate !== 'string' || candidate.length === 0 || candidate.length > MAX_PASSCODE_LENGTH) {
    return false;
  }
  if (record.source === 'dashboard') {
    const derived = await scrypt(candidate, Buffer.from(record.salt, 'hex'), 32);
    return safeEqual(derived, Buffer.from(record.hash, 'hex'));
  }
  return safeEqual(sha256(candidate), sha256(record.passcode));
}

async function savePasscode(passcode) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(passcode, salt, 32);
  const saved = { salt: salt.toString('hex'), hash: hash.toString('hex'), updatedAt: new Date().toISOString() };
  await store.command('SET', PASSCODE_KEY, JSON.stringify(saved));
  return { source: 'dashboard', salt: saved.salt, hash: saved.hash };
}

/**
 * Sessions are HMAC-signed with a key derived from a server-only secret
 * (ADMIN_SESSION_SECRET, or the Redis REST token when that is unset) and the
 * active passcode, so changing the passcode signs every other device out.
 */
function sessionKey(record) {
  const secret = process.env.ADMIN_SESSION_SECRET || store.serverSecret();
  if (!secret) throw new Error('No server secret available to sign admin sessions.');
  const passcodeId =
    record.source === 'dashboard' ? `dashboard:${record.hash}` : `env:${sha256(record.passcode).toString('hex')}`;
  return crypto.createHmac('sha256', secret).update(`farvex-admin-session-v1|${passcodeId}`).digest();
}

function issueSession(record) {
  const issuedAt = Date.now();
  const expiresAt = issuedAt + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ iat: issuedAt, exp: expiresAt })).toString('base64url');
  const signature = crypto.createHmac('sha256', sessionKey(record)).update(payload).digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
}

function verifySession(record, token) {
  if (typeof token !== 'string' || token.length > 512) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;

  const expected = crypto.createHmac('sha256', sessionKey(record)).update(payload).digest();
  if (!safeEqual(Buffer.from(signature, 'base64url'), expected)) return false;

  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof claims.exp === 'number' && claims.exp > Date.now();
  } catch {
    return false;
  }
}

function failsKey(ip, prefix = FAILS_KEY_PREFIX) {
  return prefix + ip;
}

/** Seconds left on this address's sign-in lockout, or 0 when it may try again. */
async function lockoutRemaining(ip, prefix) {
  const key = failsKey(ip, prefix);
  const [count, ttl] = await store.pipeline([
    ['GET', key],
    ['TTL', key],
  ]);
  if (Number(count) < MAX_FAILED_ATTEMPTS) return 0;
  if (Number(ttl) > 0) return Number(ttl);
  // A counter without an expiry would lock this address out forever.
  await store.command('EXPIRE', key, LOCKOUT_SECONDS);
  return LOCKOUT_SECONDS;
}

/** Counts a failed attempt and returns the failures in the current 15-minute window. */
async function recordFailure(ip, prefix) {
  const key = failsKey(ip, prefix);
  const [count] = await store.transaction([
    ['INCR', key],
    ['EXPIRE', key, LOCKOUT_SECONDS],
  ]);
  return Number(count);
}

/**
 * Reserves one sign-in attempt BEFORE the passcode is compared: SET NX EX then INCR (the window starts at the
 * first attempt and is never extended) in one transaction, so parallel guesses cannot all be compared.
 * Returns { count, ttl }; the caller refuses the attempt when count > MAX_FAILED_ATTEMPTS.
 */
async function reserveAttempt(ip, prefix) {
  const key = failsKey(ip, prefix);
  const [, count, ttl] = await store.transaction([
    ['SET', key, '0', 'EX', LOCKOUT_SECONDS, 'NX'], // starts the window; INCR keeps the TTL
    ['INCR', key],
    ['TTL', key],
  ]);
  return { count: Number(count), ttl: Number(ttl) > 0 ? Number(ttl) : LOCKOUT_SECONDS };
}

async function clearFailures(ip, prefix) {
  await store.command('DEL', failsKey(ip, prefix));
}

module.exports = {
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_SECONDS,
  MIN_PASSCODE_LENGTH,
  MAX_PASSCODE_LENGTH,
  clientIp,
  bearerToken,
  getPasscodeRecord,
  verifyPasscode,
  savePasscode,
  issueSession,
  verifySession,
  lockoutRemaining,
  recordFailure,
  clearFailures,
  reserveAttempt,
};
