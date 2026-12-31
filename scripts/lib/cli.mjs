// Shared argument parsing for the command-line scripts.

export function parseArgs(argv, spec) {
  const out = { _: [] };
  for (const [k, v] of Object.entries(spec)) if (v.default !== undefined) out[k] = v.default;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { out._.push(a); continue; }
    const [rawKey, inline] = a.slice(2).split(/=(.*)/s);
    if (rawKey.startsWith('no-') && spec[rawKey.slice(3)]?.type === 'boolean') { out[rawKey.slice(3)] = false; continue; }
    const def = spec[rawKey];
    if (!def) throw new Error(`unknown option --${rawKey}`);
    if (def.type === 'boolean') { out[rawKey] = true; continue; }
    const value = inline ?? argv[++i];
    if (value === undefined) throw new Error(`--${rawKey} needs a value`);
    if (def.multiple) (out[rawKey] = Array.isArray(out[rawKey]) ? out[rawKey] : []).push(value);
    else out[rawKey] = def.type === 'number' ? Number(value) : value;
  }
  return out;
}

/** Turns ["example.com:203.0.113.5", "example.com:443:203.0.113.5"] into { host: ip }. */
export function parseResolve(list = []) {
  const out = {};
  for (const item of [].concat(list)) {
    const parts = String(item).split(':');
    if (parts.length < 2) throw new Error(`--resolve expects host:ip or host:port:ip, got "${item}"`);
    out[parts[0]] = parts.length === 2 ? parts[1] : parts.slice(2).join(':');
  }
  return out;
}
