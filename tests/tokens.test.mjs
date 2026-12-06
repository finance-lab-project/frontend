import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {compile, cssName} from '../scripts/tokens.mjs';

const source = JSON.parse(await readFile(new URL('../design/tokens.json', import.meta.url), 'utf8'));
const colors = compile(source);
function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map(n => parseInt(n, 16) / 255)
    .map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}
test('actual component colors meet text and focus contrast thresholds', () => {
  for (const [text, surface, minimum] of [
    ['selector.text', 'selector.surface', 4.5], ['selector.selectedText', 'selector.selected', 4.5],
    ['selector.focus', 'selector.surface', 3], ['selector.focus', 'selector.selected', 3],
    ['selector.outline', 'selector.surface', 3], ['money.text', 'money.surface', 4.5]
  ]) {
    const a = luminance(colors['component.' + text]), b = luminance(colors['component.' + surface]);
    assert.ok((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= minimum, text + ' on ' + surface);
  }
});
test('CSS and TypeScript contain the same resolved values', async () => {
  const css = await readFile(new URL('../src/generated/tokens.css', import.meta.url), 'utf8');
  const ts = await readFile(new URL('../src/generated/tokens.ts', import.meta.url), 'utf8');
  assert.deepEqual(JSON.parse(ts.slice('export const tokens = '.length, ts.lastIndexOf(' as const;'))), colors);
  for (const [key, value] of Object.entries(colors)) assert.ok(css.includes(cssName(key) + ': ' + value + ';'));
});
test('broken aliases, cycles, type mismatches and invalid colors fail', () => {
  const ref = name => ({$type:'color', $value:'{' + name + '}'});
  assert.throws(() => compile({a:ref('missing')}));
  assert.throws(() => compile({a:ref('b'), b:ref('a')}));
  assert.throws(() => compile({a:ref('b'), b:{$type:'dimension',$value:{value:1,unit:'px'}}}));
  assert.throws(() => compile({a:{$type:'color',$value:{colorSpace:'srgb',components:[2,0,0],alpha:1}}}));
});
