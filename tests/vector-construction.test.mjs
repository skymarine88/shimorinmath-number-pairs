import test from 'node:test';
import assert from 'node:assert/strict';
import {generatePrep,checkTask} from '../vectors/catalog.js';
import {add} from '../vectors/engine.js';

test('initial arrow and scratch work never count as a submitted construction',()=>{
  for(const type of ['sum','scale']){
    for(let seed=1;seed<=10000;seed++){
      const t=generatePrep(type,seed);
      const end=add(t.anchor,t.expected);
      assert.notDeepEqual(t.endpoint,end);
      assert.equal(checkTask(t,[],t.endpoint).valid,false);
      assert.equal(checkTask(t,[],end).correct,true);
      const other=add(end,[3,0]);
      const scratch=[{kind:'vector',start:t.anchor,end}];
      assert.equal(checkTask(t,[],other,scratch).correct,false);
    }
  }
});
