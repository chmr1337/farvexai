'use strict';

/**
 * Demo sign-in: one shared passcode (DEMO_PASSCODE) opens a private workspace.
 * Sessions are HMAC-signed with the server secret and a hash of the passcode,
 * so changing the passcode ends every demo session.
 */

const crypto = require('crypto');
const store = require('../store.js');

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const LOCKOUT_PREFIX = 'farvex:demo:fails:';
const MAX_TOKEN_LENGTH = 1024;

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest();
}

function safeEqual(a, b) {
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Trimmed: a newline pasted into the Vercel env var UI would otherwise make sign-in impossible.
function demoPasscode() {
  return (process.env.DEMO_PASSCODE || '').trim();
}

const MIN_PASSCODE_LENGTH = 8;

/** Why the demo must not open ('missing' | 'too_short' | 'same_as_admin'), or null. Log it server-side only. */
function configProblem() {
  const passcode = demoPasscode();
  if (!passcode) return 'missing';
  if (passcode.length < MIN_PASSCODE_LENGTH) return 'too_short';
  const admin = (process.env.ADMIN_PASSCODE || '').trim();
  if (admin && passcode === admin) return 'same_as_admin';
  return null;
}

function verifyDemoPasscode(candidate) {
  const passcode = demoPasscode();
  if (!passcode || typeof candidate !== 'string' || candidate.length === 0 || candidate.length > 256) return false;
  return safeEqual(sha256(candidate), sha256(passcode));
}

function sessionKey() {
  const secret = process.env.DEMO_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || store.serverSecret();
  if (!secret) throw new Error('No server secret available to sign demo sessions.');
  return crypto.createHmac('sha256', secret).update(`farvex-demo-session-v1|${sha256(demoPasscode()).toString('hex')}`).digest();
}

function issueDemoSession({ wsId, name }) {
  const iat = Date.now();
  const exp = iat + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ wsId, name, iat, exp })).toString('base64url');
  const signature = crypto.createHmac('sha256', sessionKey()).update(payload).digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt: exp };
}

/** The session behind a token as { wsId, name, exp }, or null when it is forged, expired or from another passcode. */
function verifyDemoSession(token) {
  if (!demoPasscode() || typeof token !== 'string' || token.length > MAX_TOKEN_LENGTH) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expected = crypto.createHmac('sha256', sessionKey()).update(payload).digest();
  if (!safeEqual(Buffer.from(signature, 'base64url'), expected)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof claims.exp !== 'number' || claims.exp <= Date.now()) return null;
    if (typeof claims.wsId !== 'string' || typeof claims.name !== 'string') return null;
    return { wsId: claims.wsId, name: claims.name, exp: claims.exp };
  } catch {
    return null;
  }
}

module.exports = { LOCKOUT_PREFIX, MIN_PASSCODE_LENGTH, configProblem, demoPasscode, verifyDemoPasscode, issueDemoSession, verifyDemoSession };
