const encoder = new TextEncoder();
const DEFAULT_ITERATIONS = 210000;
const KEY_LENGTH_BITS = 256;
const DUMMY_HASH =
  'pbkdf2:210000:ZHVtbXktc2FsdC12YWx1ZQ:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

/**
 * @param {Uint8Array} bytes
 */
function toBase64(bytes) {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

/**
 * @param {string} value
 */
function fromBase64(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

/**
 * @param {Uint8Array} left
 * @param {Uint8Array} right
 */
function timingSafeEqual(left, right) {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left[index] ^ right[index];
  }
  return mismatch === 0;
}

/**
 * @param {string} password
 * @param {Uint8Array} salt
 * @param {number} iterations
 */
async function deriveKey(password, salt, iterations) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    key,
    KEY_LENGTH_BITS,
  );
  return new Uint8Array(bits);
}

/**
 * @param {string} password
 * @param {Uint8Array} [salt]
 */
export async function hashPassword(password, salt) {
  const nextSalt = salt || crypto.getRandomValues(new Uint8Array(16));
  const hash = await deriveKey(password, nextSalt, DEFAULT_ITERATIONS);
  return `pbkdf2:${DEFAULT_ITERATIONS}:${toBase64(nextSalt)}:${toBase64(hash)}`;
}

/**
 * @param {string} password
 * @param {string | null | undefined} storedHash
 */
export async function verifyPassword(password, storedHash) {
  const value = String(storedHash || DUMMY_HASH);
  const parts = value.includes(':') ? value.split(':') : value.split('$');
  const [scheme, iterationValue, saltValue, hashValue] = parts;
  const iterations = Number(iterationValue);
  const validFormat =
    scheme === 'pbkdf2' &&
    Number.isInteger(iterations) &&
    iterations >= 100000 &&
    Boolean(saltValue) &&
    Boolean(hashValue);

  try {
    const salt = validFormat ? fromBase64(saltValue) : encoder.encode('invalid');
    const expected = validFormat
      ? fromBase64(hashValue)
      : encoder.encode('invalid-hash-value-padding!!!!');
    const actual = await deriveKey(
      password || '',
      salt,
      validFormat ? iterations : DEFAULT_ITERATIONS,
    );
    return validFormat && timingSafeEqual(actual, expected);
  } catch {
    await deriveKey(password || '', encoder.encode('invalid'), DEFAULT_ITERATIONS);
    return false;
  }
}
