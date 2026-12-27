const test = require('node:test');
const assert = require('node:assert/strict');
const { generateKeyPairSync } = require('node:crypto');
const { seal, open } = require('./archive.cjs');
const {upload,existing,dailyKey} = require('./run.cjs');
test('Sri Lanka backup day starts at 02:00',()=>{
  assert.equal(dailyKey(Date.parse('2026-12-31T20:29:59Z')),'daily/2026-12-31.dump.enc');
  assert.equal(dailyKey(Date.parse('2026-12-31T20:30:00Z')),'daily/2027-01-01.dump.enc');
});

test('uses dedicated bucket and rejects corrupted downloads', async ()=>{
  const data=Buffer.from('test payload');
  let item, corrupt=false;
  const fake={async send({input}){
    assert.equal(input.Bucket,'nakathata-db-backups-private');
    assert.match(input.Key,/^daily\/.+\.dump\.enc$/);
    if(input.Body){assert.equal(input.IfNoneMatch,'*');item=input;return {};}
    assert.equal(input.Key,item.Key);
    return {Metadata:item.Metadata,Body:[corrupt ? Buffer.from('changed') : item.Body]};
  }};
  await upload(fake,data);
  assert.equal(await existing(fake,item.Key),true);
  corrupt=true;
  await assert.rejects(existing(fake,item.Key),/verification failed/);
  await assert.rejects(upload(fake,data),/verification failed/);
});

test('backup round trip with disposable test keys, no network or file output', () => {
  const {privateKey,publicKey} = generateKeyPairSync('rsa', { modulusLength: 3072 });
  const pem = publicKey.export({ type: 'spki', format: 'pem' });
  const data = process.env.TEST_PGDUMP ? require('node:fs').readFileSync(process.env.TEST_PGDUMP)
    : Buffer.from('PGDMP synthetic test only');
  const encrypted = seal(data, pem);
  assert.ok(open(encrypted, privateKey).equals(data));
  assert.ok(!seal(data, pem).equals(encrypted));
  assert.throws(() => seal(Buffer.alloc(0), pem));
  assert.throws(() => open(encrypted.subarray(0, -1), privateKey));
  encrypted[encrypted.length-1] ^= 1;
  assert.throws(() => open(encrypted, privateKey));
});
