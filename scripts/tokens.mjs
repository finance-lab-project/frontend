import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export function compile(source) {
  const leaves = new Map();
  function walk(group, prefix) {
    for (const [name, entry] of Object.entries(group)) {
      const key = prefix ? prefix + '.' + name : name;
      if (Object.hasOwn(entry, '$value')) leaves.set(key, entry);
      else walk(entry, key);
    }
  }
  walk(source, '');
  const values = {};
  function resolve(key, ancestors = []) {
    if (Object.hasOwn(values, key)) return values[key];
    const entry = leaves.get(key);
    if (!entry || ancestors.includes(key)) throw new Error('Unresolved token: ' + [...ancestors, key].join(' -> '));
    const value = entry.$value;
    let out;
    if (typeof value === 'string') {
      const match = /^\{([^{}]+)\}$/.exec(value);
      if (!match || leaves.get(match[1])?.$type !== entry.$type) throw new Error('Invalid alias: ' + key);
      out = resolve(match[1], [...ancestors, key]);
    } else if (entry.$type === 'color' && value.colorSpace === 'srgb' && value.alpha === 1 &&
               Array.isArray(value.components) && value.components.length === 3 &&
               value.components.every(c => Number.isFinite(c) && c >= 0 && c <= 1)) {
      out = '#' + value.components.map(c => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
    } else if (entry.$type === 'dimension' && value.unit === 'px' && Number.isFinite(value.value)) {
      out = value.value + 'px';
    } else if (entry.$type === 'fontFamily' && Array.isArray(value) && value.length && value.every(f => typeof f === 'string' && /^[a-zA-Z][a-zA-Z0-9-]*$/.test(f))) {
      out = value.join(', ');
    } else if (entry.$type === 'duration' && value.unit === 'ms' && Number.isFinite(value.value) && value.value >= 0) {
      out = value.value + 'ms';
    } else throw new Error('Unsupported value: ' + key);
    values[key] = out;
    return out;
  }
  for (const key of leaves.keys()) resolve(key);
  return values;
}

export function cssName(key) {
  return '--fl-' + key.replaceAll('.', '-').replace(/[A-Z]/g, char => '-' + char.toLowerCase());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const values = compile(JSON.parse(await readFile(new URL('../design/tokens.json', import.meta.url), 'utf8')));
  const output = new URL('../src/generated/', import.meta.url);
  await mkdir(output, {recursive: true});
  await writeFile(new URL('tokens.ts', output), 'export const tokens = ' + JSON.stringify(values, null, 2) + ' as const;\n');
  await writeFile(new URL('tokens.css', output), ':root {\n' + Object.entries(values).map(([key, value]) => '  ' + cssName(key) + ': ' + value + ';').join('\n') + '\n}\n');
}
