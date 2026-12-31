// Tests rate-limit semantics against an in-memory store that mirrors the
// Postgres upsert (atomic increment, fixed window, expiry reset).
import assert from 'assert';
process.env.ADMIN_PASSWORD='test-secret';
const {rateLimit,clearRateLimit,__setRateStoreForTest}=await import('../lib/ratelimit.js');
const rows=new Map();
__setRateStoreForTest({
 async consume({bucketHash,formType,windowSeconds,now}){
  const r=rows.get(bucketHash);
  if(!r||r.expires<=now){rows.set(bucketHash,{formType,count:1,expires:now+windowSeconds*1000});return 1;}
  r.count++;return r.count;
 },
 async clear(hash){rows.delete(hash);}
});
const t0=1_000_000;
// Concurrent: 20 simultaneous, limit 10 -> exactly 10 allowed
const res=await Promise.all(Array.from({length:20},()=>rateLimit({formType:'submit-sell',ip:'1.2.3.4',limit:10,windowMs:600000,now:t0})));
assert.equal(res.filter(r=>r.allowed).length,10,'concurrent limit');
// Over limit stays blocked within window
assert.equal((await rateLimit({formType:'submit-sell',ip:'1.2.3.4',limit:10,windowMs:600000,now:t0+1000})).allowed,false);
// Separation by form type and by IP: normal users unaffected
assert.equal((await rateLimit({formType:'submit-buy',ip:'1.2.3.4',limit:10,windowMs:600000,now:t0})).allowed,true);
assert.equal((await rateLimit({formType:'submit-sell',ip:'5.6.7.8',limit:10,windowMs:600000,now:t0})).allowed,true);
// Expiry: after window, allowed again with fresh count
assert.equal((await rateLimit({formType:'submit-sell',ip:'1.2.3.4',limit:10,windowMs:600000,now:t0+600001})).allowed,true);
// No raw IP stored
assert.ok(![...rows.keys()].join().includes('1.2.3.4'),'raw IP not stored');
// DB failure fails closed
__setRateStoreForTest({async consume(){throw new Error('db down');},async clear(){}});
const down=await rateLimit({formType:'submit-sell',ip:'9.9.9.9',limit:10,windowMs:600000,now:t0});
assert.deepEqual(down,{allowed:false,unavailable:true});
console.log('ratelimit tests: all passed');
