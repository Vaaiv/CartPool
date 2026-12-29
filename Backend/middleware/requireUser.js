import { findUserByToken } from '../services/authService.js'

// Put this in front of any route that needs a logged-in user.
// The route can then read req.user.
export async function requireUser(req, res, next) {
  const token = req.cookies.session
  const user = typeof token === 'string' ? await findUserByToken(token) : null

  if (!user) {
    return res.status(401).json({ error: 'Please log in.' })
  }

  req.user = user
  next()
}
