// Run from backend: node tools/memories/studio-test.cjs
require('ts-node/register/transpile-only');
const assert = require('node:assert/strict');
const {S3Client} = require('@aws-sdk/client-s3');
const {connect,store,bucket} = require('../../src/memories.storage');
const {GuestController,AlbumController} = require('../../src/memories.controller');
Object.assign(process.env,{
 MEM_R2_PRIVATE_BUCKET:'test-private',MEM_R2_ACCOUNT:'a'.repeat(32),MEM_R2_KEY:'fake',MEM_R2_SECRET:'fake',
 MEM_API_ORIGIN:'https://example.invalid',MEM_TOKEN_KEY:'01'.repeat(32),MEM_GOOGLE_ID:'test',MEM_GOOGLE_SECRET:'test'
});
const calls=[];
S3Client.prototype.send=async cmd=>{calls.push(cmd.input)};
global.fetch=async(url,opts)=>{
 calls.push([url,opts]);
 const result=url.includes('oauth2')?{refresh_token:'private-test-token',access_token:'test'}:{id:'test-folder',size:'3'};
 return {ok:true,json:async()=>result};
};
(async()=>{
 const data=Buffer.from('abc');
 const auth=await connect('order1','code','verifier');
 assert.ok(!auth.credential.includes('private-test-token'));
 await store({...auth,id:'order1',storage:'drive'},'image/jpeg','jpg',data);
 assert.ok(calls.at(-1)[1].body.includes('"parents":["test-folder"]'));
 await assert.rejects(store({...auth,id:'order2',storage:'drive'},'image/jpeg','jpg',data));
 await store({id:'order2',storage:'r2'},'image/jpeg','jpg',data);
 assert.match(calls.at(-1).Key,/^memories\/order2\/.+\.jpg$/);
 process.env.R2_BUCKET_NAME='test-private';
 assert.throws(bucket);
 const db={$queryRaw:async()=>[{active:false,token:'secret',storage:'r2',id:'order2'}]};
 assert.equal((await new AlbumController(db).status('order2')).token,undefined);
 const guest=new GuestController(db);
 await assert.rejects(guest.info('Album bad'));
 await assert.rejects(guest.upload('Album '+'a'.repeat(43),{size:3,buffer:data}),/Use JPG/);
 console.log('Mock Drive, R2, album privacy and file rejection passed');
})();
