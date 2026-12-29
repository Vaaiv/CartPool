import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt)

const HASH_LENGTH = 64
// These make hashing slow on purpose, so guessing millions of passwords takes too long.
// Changing them breaks every saved password.
const SCRYPT_OPTIONS = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }

// Returns "salt:hash". The salt is random, so two people with the same
// password still get different hashes.
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = await scryptAsync(password, salt, HASH_LENGTH, SCRYPT_OPTIONS)
  return salt + ':' + hash.toString('hex')
}

export async function isPasswordCorrect(password, savedPassword) {
  const [salt, savedHash] = savedPassword.split(':')
  const hash = await scryptAsync(password, salt, HASH_LENGTH, SCRYPT_OPTIONS)
  // Takes the same time whether the first or the last letter is wrong.
  return timingSafeEqual(hash, Buffer.from(savedHash, 'hex'))
}
