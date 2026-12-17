'use strict';

const crypto = require('crypto');
const store = require('./store.js');

const LEADS_KEY = 'farvex:leads'; // hash: lead id -> lead JSON
const LEADS_INDEX_KEY = 'farvex:leads:index'; // sorted set: lead ids scored by received time (ms)
const LIST_LIMIT = 500;
const STATUSES = ['unread', 'read', 'replied', 'archived'];
const ID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function newLeadId(type) {
  let code = '';
  for (let i = 0; i < 8; i++) code += ID_ALPHABET[crypto.randomInt(ID_ALPHABET.length)];
  return `FX-${type === 'booking' ? 'BOOK' : 'MSG'}-${code}`;
}

function isLeadId(value) {
  return typeof value === 'string' && /^FX-[A-Z0-9-]{4,40}$/.test(value);
}

function parseLead(raw) {
  if (typeof raw !== 'string') return null;
  try {
    const lead = JSON.parse(raw);
    return lead && typeof lead === 'object' && typeof lead.id === 'string' ? lead : null;
  } catch {
    return null;
  }
}

/** Stores a new lead. One MULTI/EXEC keeps the record and its index entry in step. */
async function saveLead(lead) {
  await store.transaction([
    ['HSET', LEADS_KEY, lead.id, JSON.stringify(lead)],
    ['ZADD', LEADS_INDEX_KEY, Date.parse(lead.timestamp) || Date.now(), lead.id],
  ]);
}

/** Newest leads first, plus how many are stored in total. */
async function listLeads(limit = LIST_LIMIT) {
  const [ids, total] = await store.pipeline([
    ['ZREVRANGE', LEADS_INDEX_KEY, 0, limit - 1],
    ['ZCARD', LEADS_INDEX_KEY],
  ]);
  if (!Array.isArray(ids) || ids.length === 0) return { leads: [], total: 0 };

  const rows = await store.command('HMGET', LEADS_KEY, ...ids);
  const leads = (Array.isArray(rows) ? rows : []).map(parseLead).filter(Boolean);
  return { leads, total: Math.max(Number(total) || 0, leads.length) };
}

/** Returns the updated lead, or null when it no longer exists. */
async function updateLeadStatus(id, status) {
  const lead = parseLead(await store.command('HGET', LEADS_KEY, id));
  if (!lead) return null;
  lead.status = status;
  await store.command('HSET', LEADS_KEY, id, JSON.stringify(lead));
  return lead;
}

/** Returns true when a lead was removed. */
async function deleteLead(id) {
  const [removed] = await store.transaction([
    ['HDEL', LEADS_KEY, id],
    ['ZREM', LEADS_INDEX_KEY, id],
  ]);
  return Number(removed) > 0;
}

module.exports = { STATUSES, newLeadId, isLeadId, saveLead, listLeads, updateLeadStatus, deleteLead };
