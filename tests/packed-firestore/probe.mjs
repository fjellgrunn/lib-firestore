import assert from 'node:assert/strict';
import { Firestore } from '@google-cloud/firestore';
import { DuplicateError } from '@fjell/core';
import { Contained, Primary } from '@fjell/lib-firestore';
assert.match(process.env.FIRESTORE_EMULATOR_HOST ?? '', /^127\.0\.0\.1:\d+$/);
const db = new Firestore({projectId:'demo-fjell5-fixture'});
try {
  for (const kind of ['primary','contained']) {
    const lib=kind==='primary' ? Primary.createFirestoreLibrary('member','atomic_probe',db,{},[],{}) : Contained.createFirestoreLibrary(['member','team'],['atomic_members','atomic_teams'],db,{},[],{});
    const key=kind==='primary'?{kt:'member',pk:0}:{kt:'member',pk:0,loc:[{kt:'team',lk:'t'}]};
    const path=kind==='primary'?'atomic_probe/0':'atomic_teams/t/atomic_members/0';
    const results=await Promise.allSettled(['first','second'].map(name=>lib.operations.create({name},{key})));
    const wins=results.filter(x=>x.status==='fulfilled'), losses=results.filter(x=>x.status==='rejected');
    assert.equal(wins.length,1,JSON.stringify(results)); assert.equal(losses.length,1);
    const stored=await db.doc(path).get(); assert.equal(stored.get('name'),wins[0].value.name);
    assert.ok(losses[0].reason instanceof DuplicateError,'public top-level error is not shared-core DuplicateError');
    assert.equal(losses[0].reason.errorInfo.context.key?.primary,0);
    await db.doc(path).delete();
    const hookError=new Error('packed hook failure');
    const options={hooks:{preCreate:async()=>{throw hookError;}}};
    const hooked=kind==='primary' ? Primary.createFirestoreLibrary('member','atomic_probe',db,options,[],{}) : Contained.createFirestoreLibrary(['member','team'],['atomic_members','atomic_teams'],db,options,[],{});
    let hookFailure; try { await hooked.operations.create({name:'hook'}, {key}); } catch(e) { hookFailure=e; }
    let cursor=hookFailure, found=false; while(cursor) { if(cursor===hookError) { found=true; break; } cursor=cursor.cause; }
    assert.ok(found,'hook error not retained'); assert.equal((await db.doc(path).get()).exists,false);
    const invalidOptions={validators:{onCreate:async()=>false}};
    const invalid=kind==='primary' ? Primary.createFirestoreLibrary('member','atomic_probe',db,invalidOptions,[],{}) : Contained.createFirestoreLibrary(['member','team'],['atomic_members','atomic_teams'],db,invalidOptions,[],{});
    let validationFailure; try { await invalid.operations.create({name:'invalid'}, {key}); } catch(e) { validationFailure=e; }
    cursor=validationFailure; found=false; while(cursor) { if(cursor.constructor.name==='CreateValidationError') { found=true; break; } cursor=cursor.cause; }
    assert.ok(found,'validation error not retained'); assert.equal((await db.doc(path).get()).exists,false);
    console.log(`${kind}: atomic winner preserved; top-level shared-Core duplicate and zero metadata`);
  }
} finally { await db.terminate(); }
