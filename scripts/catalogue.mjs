import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Read only the checked-in V2 seed format. Never execute SQL or connect to a database.
const sql = readFileSync(new URL('../src/main/resources/db/migration/V2__seed_normalized_schemes.sql', import.meta.url), 'utf8');
const unquote = s => s.slice(1,-1).replaceAll("''", "'");
export const schemes = sql.split(/-- Scheme #\d+:/).slice(1).map(block => {
  const row = block.match(/\) VALUES \(([\s\S]*?)\) ON CONFLICT \(code\)/)[1];
  const fields = row.match(/'(?:''|[^'])*'|NULL|TRUE|FALSE|\d+(?:\.\d+)?/g);
  assert.equal(fields.length,17,block.slice(0,60));
  const [code,name,ministry,,summary,benefit,,,url,min,max,income,disabled,state,start,end,active] =
    fields.map(v => v.startsWith("'") ? unquote(v) : v === 'NULL' ? null : v);
  function list(table) {
    return block.split('\n').filter(line=>line.includes('INSERT INTO yojna_setu.scheme_'+table+' '))
      .map(line=>unquote(line.match(/v_scheme_id, ('(?:''|[^'])*')/)[1]));
  }
  return {code,name,ministry,summary,benefit,min:+min,max:max===null?130:+max,
    income:income===null?null:+income,disabled:disabled==='TRUE',states:state.split(',').map(s=>s.trim()),
    start,end,active:active==='TRUE',gender:list('genders'),category:list('castes'),
    occupation:list('occupations'),community:list('religions'),docs:list('documents')};
});
assert.equal(schemes.length,82);
assert.equal(new Set(schemes.map(s=>s.code)).size,schemes.length);
