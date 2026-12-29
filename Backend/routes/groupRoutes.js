import express from 'express'
import { getGroup, getGroups, postGroup, postJoin } from '../controllers/groupController.js'
import { postFinishOrder, postOrder } from '../controllers/orderController.js'
import { requireUser } from '../middleware/requireUser.js'

const router = express.Router()

// Every route below needs a logged-in user.
router.use(requireUser)

// index.js adds /api/groups in front of these.
router.get('/', getGroups)
router.post('/', postGroup)
router.post('/join', postJoin)
router.get('/:groupId', getGroup)
router.post('/:groupId/orders', postOrder)
router.post('/:groupId/orders/finish', postFinishOrder)

export default router
