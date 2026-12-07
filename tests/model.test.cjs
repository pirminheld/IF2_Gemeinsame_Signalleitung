const assert=require('node:assert/strict');const {evaluate}=require('../model.js');
for(const a of [false,true])for(const b of [false,true]){
 const gate=evaluate('gate',[a,b],[],[]),oc=evaluate('oc',[a,b],[],[]),direct=evaluate('direct',[a,b],[],[]);
 assert.equal(gate.bus,a||b?0:1);assert.equal(oc.bus,gate.bus);assert.equal(direct.bus,a!==b?'conflict':a?0:1);
 assert.deepEqual(oc.pins,[a?0:'Z',b?0:'Z']);
}
for(const a of [false,true])for(const b of [false,true])for(const da of [0,1])for(const db of [0,1]){
 const r=evaluate('tri',[],[a,b],[da,db]);assert.equal(r.bus,!a&&!b?'floating':a&&b&&da!==db?'conflict':a?da:db);
}
console.log('24 Zustandskombinationen geprüft: UND, Konflikt, Open-Collector, Tri-State.');
