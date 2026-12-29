import express from 'express'
import { getMe, logIn, logOut, signUp } from '../controllers/authController.js'
import { requireUser } from '../middleware/requireUser.js'

const router = express.Router()

// index.js adds /api/auth in front of these.
router.post('/signup', signUp)
router.post('/login', logIn)
router.post('/logout', logOut)
router.get('/me', requireUser, getMe)

export default router
