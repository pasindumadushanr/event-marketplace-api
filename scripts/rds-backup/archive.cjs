const { randomBytes, publicEncrypt, privateDecrypt, createCipheriv, createDecipheriv,
  createPublicKey, constants } = require('node:crypto');
const magic = Buffer.from('NAKDB01');
const wrap = { padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' };

function seal(dump, publicPem) {
  if (dump.subarray(0, 5).toString() !== 'PGDMP') throw Error('Not a PostgreSQL custom archive');
  const key = createPublicKey(publicPem);
  if (key.asymmetricKeyType !== 'rsa' || key.asymmetricKeyDetails.modulusLength < 3072)
    throw Error('Expected RSA public key (3072 bits or larger)');
  const aes = randomBytes(32);
  try {
    const wrapped = publicEncrypt({ ...wrap, key }, aes);
    const size = Buffer.alloc(2);
    size.writeUInt16BE(wrapped.length);
    const nonce = randomBytes(12);
    const header = Buffer.concat([magic, size, wrapped, nonce]);
    const cipher = createCipheriv('aes-256-gcm', aes, nonce);
    cipher.setAAD(header);
    return Buffer.concat([header, cipher.update(dump), cipher.final(), cipher.getAuthTag()]);
  } finally { aes.fill(0); }
}

function open(archive, privateKey) {
  if (!archive.subarray(0, magic.length).equals(magic)) throw Error('Unknown backup format');
  const start = magic.length + 2;
  const end = start + archive.readUInt16BE(magic.length);
  if (end + 28 >= archive.length) throw Error('Incomplete archive');
  const aes = privateDecrypt({ ...wrap, key: privateKey }, archive.subarray(start, end));
  try {
    const decipher = createDecipheriv('aes-256-gcm', aes, archive.subarray(end, end + 12));
    decipher.setAAD(archive.subarray(0, end + 12));
    decipher.setAuthTag(archive.subarray(-16));
    return Buffer.concat([decipher.update(archive.subarray(end + 12, -16)), decipher.final()]);
  } finally { aes.fill(0); }
}

module.exports = { seal, open };
