import express from 'express'
import { getNotifications, postRead } from '../controllers/notificationController.js'
import { requireUser } from '../middleware/requireUser.js'

const router = express.Router()

// Every route below needs a logged-in user.
router.use(requireUser)

// index.js adds /api/notifications in front of these.
router.get('/', getNotifications)
router.post('/read', postRead)

export default router
