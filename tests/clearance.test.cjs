const { test } = require('node:test');
const assert = require('node:assert/strict');
const { check } = require('../src/clearance.js');
const route = require('../src/itinerary.js').sample;
const base = { altitude:['4858','ft'], depth:['45','ft'], duration:['30','min'], oxygen:['21','%'],
  start:['140','bar'], turn:['85','bar'], reserve:['50','bar'] };
const diver = (waterL=12, litresMin=18) => ({
  title:'A', diver:{ tank:{waterL}, rate:{litresMin}, startBar:140 },
});
const plan = (changes={}, swim, team=[diver(12,10)]) => check({...base,...changes},swim,team);
test('JB-197 missing quantity or team fails closed and pressure order is strict', () => {
  for (const key of Object.keys(base)) {
    const p={...base};
    delete p[key];
    assert.equal(check(p,null,[diver()]).key,key);
  }
  assert.ok(plan({turn:base.start}).message);
  assert.equal(plan({},null,[]).key,'add-diver');
  assert.equal(plan({start:['.2','bar'],turn:['.15','bar'],reserve:['.1','bar']}).key,'start');
});
test('JB-198 unrounded depth in either unit system', () => {
  for(const depth of [['60','ft'],['18.288','m']]) assert.ok(plan({depth}).ends);
  for(const depth of [['60.000001','ft'],['18.288001','m'],['18.3','m']])
    assert.equal(plan({depth}).key,'depth');
  const deep = [...route];
  deep[8]=18288001;
  assert.equal(plan({},deep).key,'depth');
});
test('JB-199 full-depth NDL and direct ascent failure between timed points', () => {
  assert.match(plan({depth:['60','ft'],duration:['41','min']}).message,/no-decompression/);
  const swim=[20,80,350,80,20,30,20,9144000,18288000,4572000];
  assert.match(plan({depth:['60','ft'], duration:['60','min']},swim).message,/no-decompression/);
  const longer=[...swim]; longer[2]=450;
  assert.match(plan({depth:['60','ft'],duration:['70','min']},longer).message,/no-decompression/);
});
test('JB-200 independently integrated turn and reserve across the entire team', () => {
  const pass=plan({},route,[diver()]);
  assert.equal(pass.turnAt,15);
  assert.ok(Math.abs(pass.ends[0]-(140-18*(.85*30+.0980665*292.608)/12)) < 1e-6);
  assert.equal(plan({},route,[diver(),diver(10)]).key,'reserve');
  assert.equal(plan({turn:['100','bar']},route,[diver()]).key,'turn');
  assert.equal(plan({},null,[diver()]).key,'reserve');
  assert.equal(plan().turnAt,15);
});
