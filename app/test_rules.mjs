import assert from 'node:assert/strict';import test from 'node:test';import{createRequire}from'node:module';
const r=createRequire(import.meta.url)('./web/js/rules.js');
test('time rules',()=>{const at=h=>new Date(2026,0,5,Math.floor(h),h%1*60),c=o=>r.clockRules({now:at(16),limit:45,used:0,hours:1,from:15,to:19,bed:20,...o});
 assert.deepEqual(c(),{why:'',left:45});assert.equal(c({used:45*60}).why,'done');assert.equal(c({used:45*60-30}).left,1);assert.equal(c({now:at(14)}).why,'early');assert.equal(c({now:at(19)}).why,'late');assert.equal(c({now:at(18.5)}).left,30);assert.equal(c({now:at(20)}).why,'bed');assert.equal(c({now:at(2),hours:0}).why,'');assert.deepEqual(c({paused:1}),{why:'paused',left:45});assert.equal(c({bedNow:1}).why,'bed')});
