#!/usr/bin/env node
/**
 * Generate a PBKDF2 hash for CUSTOMIZER_ADMINS.
 *
 * Usage:
 *   node scripts/hash-admin-password.mjs "your-password"
 */

const password = process.argv[2];

if (!password) {
  console.error('Usage: node scripts/hash-admin-password.mjs "your-password"');
  process.exit(1);
}

const encoder = new TextEncoder();
const iterations = 210000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const key = await crypto.subtle.importKey(
  'raw',
  encoder.encode(password),
  'PBKDF2',
  false,
  ['deriveBits'],
);
const bits = await crypto.subtle.deriveBits(
  {name: 'PBKDF2', salt, iterations, hash: 'SHA-256'},
  key,
  256,
);

function toBase64(bytes) {
  return Buffer.from(bytes).toString('base64');
}

console.log(
  `pbkdf2:${iterations}:${toBase64(salt)}:${toBase64(new Uint8Array(bits))}`,
);
