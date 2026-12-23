import test from 'node:test';
import assert from 'node:assert/strict';
import '../assessment/progress.js';

const {trends,pace}=globalThis.SHIMProgress;
const attempt=(seconds,correct=10,answered=10)=>({seconds,correct,answered,total:10});

test('missing answers and zero elapsed time cannot improve pace',()=>{
  const full=attempt(90);
  for(const partial of [attempt(18,9,9),attempt(10,0,0),attempt(0)]){
    assert.equal(pace(partial),null);
    assert.deepEqual(trends([full,partial]).complete,[full]);
    assert.equal(trends([full,partial]).best,full);
  }
  assert.equal(pace(full),9);
});

test('a faster, less accurate attempt is visible but does not displace a record',()=>{
  const first=attempt(90),record=attempt(62),last=attempt(41,8);
  const x=trends([first,record,last]);
  assert.equal(x.best,record);
  assert.equal(x.previous,record);
  assert.equal(x.current,last);
  assert.equal(x.top,100);
});

test('the record belongs to the fastest complete attempt at peak accuracy of at least 90%',()=>{
  assert.equal(trends([attempt(80,8)]).best,null);
  const high=attempt(70,9),best=attempt(120);
  assert.equal(trends([high,attempt(75,9)]).best,high);
  assert.equal(trends([high,best,attempt(60,9)]).best,best);
});
