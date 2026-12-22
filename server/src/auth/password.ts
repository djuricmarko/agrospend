import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const keyLength = 32;
// One of the settings that OWASP recommends. It needs a little over Node's default 32 MB.
const options = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

function deriveKey(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    // Keyboards can encode a letter such as "č" in two ways. Normalized, both match.
    scrypt(password.normalize(), salt, keyLength, options, (err, key) => {
      if (err) {
        reject(err);
      } else {
        resolve(key);
      }
    });
  });
}

/** Returns `salt:key`, both in base64. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt);

  return `${salt.toString('base64')}:${key.toString('base64')}`;
}

export async function verifyPassword(password: string, hash: string) {
  const [salt = '', key = ''] = hash.split(':');
  const expected = Buffer.from(key, 'base64');
  const actual = await deriveKey(password, Buffer.from(salt, 'base64'));

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
