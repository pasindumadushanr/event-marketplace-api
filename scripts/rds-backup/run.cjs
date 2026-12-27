const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { seal } = require('./archive.cjs');
const bucket = 'nakathata-db-backups-private';
const host = 'nakathata-prod.c5qo28cosi7l.ap-southeast-2.rds.amazonaws.com';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
function required(name) {
  if (!process.env[name]?.trim()) throw Error('Missing configuration');
  return process.env[name].trim();
}
function dumpDatabase() {
  const env = {
    PATH: process.env.PATH, PGHOST: host, PGDATABASE: 'nakathata', PGPORT: '5432',
    PGUSER: 'nakathata_backup', PGPASSWORD: readFileSync('/etc/secrets/backup-db-password','utf8').trim(),
    PGSSLMODE: 'verify-full', PGSSLROOTCERT: '/etc/secrets/sydney-root.pem',
    PGCONNECT_TIMEOUT: '15', PGOPTIONS: '-c default_transaction_read_only=on'
  };
  const opts = {env,timeout:240000,maxBuffer:96*1024*1024};
  const dump = spawnSync('pg_dump',['-w','-Fc','--no-owner','--no-acl','--lock-wait-timeout=15s'],opts);
  if (dump.status !== 0) throw Error('Dump failed');
  const check = spawnSync('pg_restore',['--no-owner','--no-privileges','--file=/dev/null'],{...opts,input:dump.stdout});
  if (check.status !== 0) throw Error('Unreadable dump');
  return dump.stdout;
}
// Each Sri Lankan backup day begins at 02:00 (20:30 UTC the previous day).
function dailyKey(now=Date.now()) {
  return 'daily/'+new Date(now+210*60000).toISOString().slice(0,10)+'.dump.enc';
}
async function verify(client, Key, expected) {
  const remote = await client.send(new GetObjectCommand({ Bucket:bucket, Key }));
  const hash = createHash('sha256');
  for await (const chunk of remote.Body) hash.update(chunk);
  const sum=hash.digest('hex');
  if(sum !== remote.Metadata?.sha256 || (expected && expected!==sum))
    throw Error('Read-back verification failed');
}
async function existing(client,Key) {
  try { await verify(client,Key); return true; }
  catch(e) { if(e.name==='NoSuchKey') return false; throw e; }
}
async function upload(client, bytes, Key=dailyKey()) {
  const sha256=digest(bytes);
  await client.send(new PutObjectCommand({ Bucket:bucket, Key, Body:bytes, Metadata:{sha256},
    IfNoneMatch:'*', ContentType:'application/octet-stream' }));
  await verify(client,Key,sha256);
  return Key;
}
async function run() {
  let step = 'configuration';
  let client;
  try {
    required('BACKUP_ALERT_TO');
    const account = required('BACKUP_R2_ACCOUNT_ID');
    if (!/^[a-f0-9]{32}$/.test(account)) throw Error('Invalid account');
    const pem = readFileSync('/etc/secrets/backup-public.pem','utf8');
    if(!pem.startsWith('-----BEGIN PUBLIC KEY-----')) throw Error('Public key only');
    client = new S3Client({region:'auto',endpoint:'https://'+account+'.r2.cloudflarestorage.com',
      credentials:{accessKeyId:required('BACKUP_R2_KEY_ID'),secretAccessKey:required('BACKUP_R2_SECRET')},
      forcePathStyle:true,maxAttempts:3,requestChecksumCalculation:'WHEN_REQUIRED'});
    const key=dailyKey();
    step='checking existing backup';
    if(await existing(client,key)) return;
    step='database export and archive validation';
    const data=dumpDatabase();
    step='encryption';
    const bytes=seal(data,pem);
    data.fill(0);
    step='private upload and download verification';
    console.log('Verified backup:',await upload(client,bytes,key));
  } catch {
    process.exitCode=1;
    console.error('Daily database backup failed at:',step);
    if(process.env.BACKUP_ALERT_TO){
      try{
        const { Resend }=require('resend');
        const result=await new Resend(required('RESEND_API_KEY')).emails.send({
          from:process.env.SMTP_FROM_EMAIL || 'noreply@nakathata.lk',to:required('BACKUP_ALERT_TO'),
          subject:'Nakathata RDS backup failed',
          text:'Backup failed at '+step+' on '+new Date().toISOString()+'. Check the backup job and latest verified recovery point.'
        });
        if(result.error) throw Error('Email failed');
      }catch{console.error('Alert delivery failed');}
    }
  }finally{client?.destroy();}
}
if(require.main===module)run();
module.exports={upload,existing,dailyKey};
