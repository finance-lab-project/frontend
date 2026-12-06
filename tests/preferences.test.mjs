import assert from 'node:assert/strict';
import test from 'node:test';
import {defaults,readPreferences} from '../src/design/preferences.ts';
test('unknown schema or invalid shape recovers safe defaults',()=>{
  for(const value of [null,{},[],{version:2},{version:1,density:'invalid',order:'spending',hidden:['invalid']}])
    assert.deepEqual(readPreferences(value),defaults());
});
test('removed panels disappear, duplicates collapse and newly available panels become visible',()=>{
  assert.deepEqual(readPreferences({version:1,density:'compact',order:['activity','removed','activity'],hidden:['removed','spending','spending']}),
    {version:1,density:'compact',order:['activity','spending','savings'],hidden:['spending']});
  assert.deepEqual(readPreferences({version:1,order:['spending'],hidden:['required-balances']} ).hidden,[]);
});
