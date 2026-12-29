import {
  SESSION_DAYS,
  checkLogin,
  createSession,
  createUser,
  deleteSession,
} from '../services/authService.js'
import { createLimiter } from '../services/attemptLimiter.js'

// 5 wrong passwords per email, then wait up to 15 minutes.
const loginLimiter = createLimiter(5, 15)

const MAX_NAME_LENGTH = 50
const MAX_EMAIL_LENGTH = 254
const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 200

// Something, then @, then something with a dot in it.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const COOKIE_OPTIONS = {
  // JavaScript on the page can't read the cookie.
  httpOnly: true,
  // Other websites can't send requests that use this cookie.
  sameSite: 'lax',
  // Once the site is online, only send the cookie over https.
  secure: process.env.NODE_ENV === 'production',
}

// Anything that isn't text counts as empty.
function readText(value) {
  return typeof value === 'string' ? value : ''
}

async function startSession(res, user) {
  const token = await createSession(user.id)
  const maxAge = SESSION_DAYS * 24 * 60 * 60 * 1000
  res.cookie('session', token, { ...COOKIE_OPTIONS, maxAge })
}

// Handles POST /api/auth/signup
export async function signUp(req, res) {
  const displayName = readText(req.body?.displayName).trim()
  const email = readText(req.body?.email).trim().toLowerCase()
  const password = readText(req.body?.password)

  if (displayName === '' || displayName.length > MAX_NAME_LENGTH) {
    return res.status(400).json({ error: 'Name must be 1 to 50 characters.' })
  }
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email.' })
  }
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    return res.status(400).json({ error: 'Password must be 8 to 200 characters.' })
  }

  const user = await createUser(displayName, email, password)
  if (!user) {
    return res.status(409).json({ error: 'This email already has an account.' })
  }

  // A new user is logged in straight away.
  await startSession(res, user)
  res.status(201).json({ user })
}

// Handles POST /api/auth/login
export async function logIn(req, res) {
  const email = readText(req.body?.email).trim().toLowerCase()
  const password = readText(req.body?.password)

  if (
    email === '' ||
    password === '' ||
    email.length > MAX_EMAIL_LENGTH ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    return res.status(400).json({ error: 'Please enter your email and password.' })
  }

  if (!loginLimiter.allow(email)) {
    return res
      .status(429)
      .json({ error: 'Too many attempts. Please try again in 15 minutes.' })
  }

  const user = await checkLogin(email, password)
  if (!user) {
    // Don't say which one was wrong, so nobody can test which emails have accounts.
    return res.status(401).json({ error: 'Wrong email or password.' })
  }

  loginLimiter.clear(email)
  await startSession(res, user)
  res.json({ user })
}

// Handles POST /api/auth/logout
export async function logOut(req, res) {
  const token = req.cookies.session
  if (typeof token === 'string') {
    await deleteSession(token)
  }

  res.clearCookie('session', COOKIE_OPTIONS)
  res.status(204).end()
}

// Handles GET /api/auth/me. requireUser runs first and fills in req.user.
export function getMe(req, res) {
  res.json({ user: req.user })
}
