'use strict';

/**
 * Tiny client for the Upstash Redis REST API — the database behind Vercel's
 * Storage → Redis integration. Plain fetch, no SDK dependency.
 *
 * Reads the same environment variables as the official @upstash/redis SDK:
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN   (database created on upstash.com)
 *   KV_REST_API_URL / KV_REST_API_TOKEN                 (database connected through Vercel)
 */

const REQUEST_TIMEOUT_MS = 8000;

function getConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

function isConfigured() {
  return getConfig() !== null;
}

/** A long random secret only the server knows (the Redis REST token). */
function serverSecret() {
  const config = getConfig();
  return config ? config.token : null;
}

async function post(path, body) {
  const config = getConfig();
  if (!config) throw new Error('Lead store is not configured.');

  const response = await fetch(config.url + path, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(`Redis request failed: ${(data && data.error) || `HTTP ${response.status}`}`);
  }
  if (data === null) throw new Error('Redis returned an unreadable response.');
  return data;
}

function toArgs(command) {
  return command.map((part) => String(part));
}

function unwrap(reply) {
  if (!reply || typeof reply !== 'object') throw new Error('Redis returned an unexpected reply.');
  if (reply.error) throw new Error(`Redis error: ${reply.error}`);
  return reply.result;
}

function unwrapAll(data) {
  // A discarded transaction answers with a single {error} object instead of an array.
  if (!Array.isArray(data)) throw new Error(`Redis error: ${(data && data.error) || 'unexpected reply'}`);
  return data.map(unwrap);
}

/** Runs one command, e.g. command('HGET', 'key', 'field'). */
async function command(...parts) {
  return unwrap(await post('/', toArgs(parts)));
}

/** Runs several commands in one round trip (not atomic). */
async function pipeline(commands) {
  return unwrapAll(await post('/pipeline', commands.map(toArgs)));
}

/** Runs several commands as one MULTI/EXEC transaction. */
async function transaction(commands) {
  return unwrapAll(await post('/multi-exec', commands.map(toArgs)));
}

module.exports = { isConfigured, serverSecret, command, pipeline, transaction };
