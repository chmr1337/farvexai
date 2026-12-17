'use strict';

const crypto = require('crypto');
const store = require('./store.js');

const AUDIT_KEY = 'farvex:audit'; // list, newest first
const AUDIT_MAX_ENTRIES = 500;
const AUDIT_PAGE_SIZE = 200;

function parseEntry(raw) {
  try {
    const entry = JSON.parse(raw);
    return entry && typeof entry === 'object' && typeof entry.id === 'string' ? entry : null;
  } catch {
    return null;
  }
}

/** Records a security event. Never throws: a failed audit write must not block the action itself. */
async function append(req, type, details, severity = 'INFO') {
  const entry = {
    id: 'SEC-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
    timestamp: new Date().toISOString(),
    type,
    details,
    severity,
    agent: String((req && req.headers && req.headers['user-agent']) || 'unknown').slice(0, 80),
  };
  try {
    await store.pipeline([
      ['LPUSH', AUDIT_KEY, JSON.stringify(entry)],
      ['LTRIM', AUDIT_KEY, 0, AUDIT_MAX_ENTRIES - 1],
    ]);
  } catch (err) {
    console.error('[FARVEX ADMIN] Audit write failed:', err);
  }
  return entry;
}

async function list(limit = AUDIT_PAGE_SIZE) {
  const rows = await store.command('LRANGE', AUDIT_KEY, 0, limit - 1);
  return (Array.isArray(rows) ? rows : []).map(parseEntry).filter(Boolean);
}

module.exports = { append, list };
