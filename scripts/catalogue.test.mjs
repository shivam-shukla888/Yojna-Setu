import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, parseIncome } from '../demo/rules.mjs';
import { schemes } from './catalogue.mjs';

const farmer = {age:28, income:150000, occupation:'FARMER', state:'Uttar Pradesh', gender:'FEMALE', category:'OBC', community:'Unspecified', disabled:false};
const sample = schemes.find(s=>s.code==='PM-KISAN');
const eligible = (scheme,p) => check(scheme,p,'2026-12-20').every(r=>r.passes);

test('formats Indian annual income and rejects ambiguous inputs',()=>{
  for(const v of ['1.5 lakh','1,50,000','₹150000','1.5 लाख','150k']) assert.equal(parseIncome(v),150000);
  for(const v of ['-1','1.2.3','', '3 or 5','15,00']) assert.equal(parseIncome(v),null);
  assert.equal(parseIncome('0'),0);
});
test('farmer sample applies inclusive limits',()=>{
  assert.ok(eligible(sample,{...farmer,income:200000}));
  assert.ok(!eligible(sample,{...farmer,income:200001}));
  assert.ok(!eligible(sample,{...farmer,occupation:'STUDENT'}));
});
test('individual checks respect region, community, gender and dates',()=>{
  const s={...sample,gender:['FEMALE'],states:['Sikkim','Uttar Pradesh'],community:['SIKH']};
  assert.ok(!eligible(s,farmer));
  const p={...farmer,community:'SIKH'};
  assert.ok(eligible(s,p));
  assert.ok(!eligible(s,{...p,gender:'MALE'}));
  assert.ok(!eligible({...s,end:'2020-01-01'},p));
});
test('all sample records have enough data to evaluate',()=>{
  for(const s of schemes) {
    assert.ok(s.name && s.benefit && s.summary);
    assert.equal(check(s,farmer).length,9);
  }
});
