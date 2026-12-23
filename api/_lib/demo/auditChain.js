'use strict';

// Append-only audit log where every event carries the SHA-256 of the previous one.

const crypto = require('crypto');

const GENESIS = '0'.repeat(64);

function hashEvent(prevHash, e) {
  const body = JSON.stringify({ seq: e.seq, at: e.at, actor: e.actor, action: e.action, docId: e.docId, workflowId: e.workflowId, details: e.details });
  return crypto.createHash('sha256').update(`${prevHash}|${body}`).digest('hex');
}

function appendEvent(ws, { actor, action, docId = null, workflowId = null, details = {} }, now) {
  const last = ws.audit[ws.audit.length - 1];
  const event = { seq: last ? last.seq + 1 : 1, at: now, actor, action, docId, workflowId, details: JSON.parse(JSON.stringify(details)), prevHash: last ? last.hash : GENESIS };
  event.hash = hashEvent(event.prevHash, event);
  ws.audit.push(event);
  return event;
}

function verifyChain(events) {
  let prev = GENESIS;
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (e.seq !== i + 1 || e.prevHash !== prev || e.hash !== hashEvent(prev, e)) {
      return { ok: false, brokenAt: i + 1, count: events.length };
    }
    prev = e.hash;
  }
  return { ok: true, brokenAt: null, count: events.length };
}

module.exports = { GENESIS, appendEvent, verifyChain };
