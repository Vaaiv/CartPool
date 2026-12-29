import { createHash, randomBytes } from 'node:crypto'
import pool from '../db/pool.js'
import { hashPassword, isPasswordCorrect } from './passwordService.js'

export const SESSION_DAYS = 30

// PostgreSQL's code for "this breaks a UNIQUE rule".
const DUPLICATE_ERROR = '23505'

// Used when an email has no account, so that login takes just as long.
// Otherwise a fast answer would reveal which emails are registered.
const fakePasswordHash = await hashPassword(randomBytes(16).toString('hex'))

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

// $1, $2, $3 keep the user's text separate from the SQL, which prevents SQL injection.
// Returns null if the email already has an account.
export async function createUser(displayName, email, password) {
  const passwordHash = await hashPassword(password)

  try {
    const result = await pool.query(
      `INSERT INTO users (display_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, display_name AS "displayName", email`,
      [displayName, email, passwordHash],
    )
    return result.rows[0]
  } catch (error) {
    if (error.code === DUPLICATE_ERROR) {
      return null
    }
    throw error
  }
}

// Returns the user, or null if the email or password is wrong.
export async function checkLogin(email, password) {
  const result = await pool.query(
    `SELECT id, display_name AS "displayName", email, password_hash
     FROM users
     WHERE lower(email) = $1`,
    [email],
  )
  const user = result.rows[0]

  const savedPassword = user ? user.password_hash : fakePasswordHash
  const isCorrect = await isPasswordCorrect(password, savedPassword)
  if (!user || !isCorrect) {
    return null
  }

  // Leave the password hash out, so it never reaches the browser.
  return { id: user.id, displayName: user.displayName, email: user.email }
}

// Returns the token for the cookie. The database only gets its hash.
export async function createSession(userId) {
  const token = randomBytes(32).toString('hex')

  // A good moment to clean up sessions that have ended.
  await pool.query('DELETE FROM sessions WHERE expires_at <= now()')
  await pool.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + make_interval(days => $3))`,
    [hashToken(token), userId, SESSION_DAYS],
  )
  return token
}

// Returns the logged-in user, or null if the session is unknown or has ended.
export async function findUserByToken(token) {
  const result = await pool.query(
    `SELECT users.id, users.display_name AS "displayName", users.email
     FROM sessions
     JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = $1 AND sessions.expires_at > now()`,
    [hashToken(token)],
  )
  return result.rows[0] ?? null
}

export async function deleteSession(token) {
  await pool.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)])
}
