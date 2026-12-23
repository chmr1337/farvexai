/**
 * In-memory Upstash Redis REST emulator for tests. It replaces global.fetch for
 * one URL: GET, SET (EX, PX, PXAT, EXAT, NX), DEL, INCR, EXPIRE (NX), TTL over "/", "/pipeline"
 * and "/multi-exec". Any other URL goes to the onOther(url, init) hook.
 */
'use strict';

function installRedisEmulator({ url, token, onOther }) {
  const db = new Map(); // key -> { value, expiresAt }
  let down = false;

  function live(key) {
    const item = db.get(key);
    if (item && item.expiresAt !== null && item.expiresAt <= Date.now()) {
      db.delete(key);
      return undefined;
    }
    return item;
  }

  function exec(command) {
    const [name, ...a] = command;
    switch (name.toUpperCase()) {
      case 'GET': {
        const item = live(a[0]);
        return item ? item.value : null;
      }
      case 'SET': {
        let expiresAt = null;
        let nx = false;
        for (let i = 2; i < a.length; i++) {
          const opt = a[i].toUpperCase();
          if (opt === 'EX') expiresAt = Date.now() + Number(a[++i]) * 1000;
          else if (opt === 'PX') expiresAt = Date.now() + Number(a[++i]);
          else if (opt === 'PXAT') expiresAt = Number(a[++i]);
          else if (opt === 'EXAT') expiresAt = Number(a[++i]) * 1000;
          else if (opt === 'NX') nx = true;
          else throw new Error(`ERR syntax error near ${a[i]}`);
        }
        if (nx && live(a[0])) return null;
        db.set(a[0], { value: a[1], expiresAt });
        return 'OK';
      }
      case 'DEL': {
        let removed = 0;
        for (const key of a) if (live(key) && db.delete(key)) removed++;
        return removed;
      }
      case 'INCR': {
        const item = live(a[0]);
        const next = (item ? Number(item.value) : 0) + 1;
        if (item) item.value = String(next);
        else db.set(a[0], { value: String(next), expiresAt: null });
        return next;
      }
      case 'EXPIRE': {
        const item = live(a[0]);
        if (!item) return 0;
        if (a[2] && a[2].toUpperCase() === 'NX' && item.expiresAt !== null) return 0;
        item.expiresAt = Date.now() + Number(a[1]) * 1000;
        return 1;
      }
      case 'TTL': {
        const item = live(a[0]);
        if (!item) return -2;
        return item.expiresAt === null ? -1 : Math.ceil((item.expiresAt - Date.now()) / 1000);
      }
      default:
        throw new Error(`ERR unknown command '${name}'`);
    }
  }

  function run(command) {
    if (!Array.isArray(command) || !command.every((part) => typeof part === 'string')) {
      throw new Error('ERR every command part must be a string');
    }
    return exec(command);
  }

  const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

  global.fetch = async (input, init = {}) => {
    const target = String(input);
    if (!target.startsWith(url)) {
      if (onOther) return onOther(target, init);
      throw new Error(`Unexpected outbound request in test: ${target}`);
    }
    // Let other pending requests run first, so concurrent requests really interleave.
    await new Promise((resolve) => setImmediate(resolve));
    if (down) throw new TypeError('fetch failed');
    if ((init.headers || {}).Authorization !== `Bearer ${token}`) return json(401, { error: 'Unauthorized' });

    const path = target.slice(url.length) || '/';
    const body = JSON.parse(init.body);
    if (path === '/') {
      try {
        return json(200, { result: run(body) });
      } catch (err) {
        return json(400, { error: err.message });
      }
    }
    if (path === '/pipeline' || path === '/multi-exec') {
      return json(200, body.map((command) => {
        try {
          return { result: run(command) };
        } catch (err) {
          return { error: err.message };
        }
      }));
    }
    return json(404, { error: 'Not found' });
  };

  return {
    db,
    reset() { db.clear(); down = false; },
    setDown(value) { down = Boolean(value); },
  };
}

module.exports = { installRedisEmulator };
