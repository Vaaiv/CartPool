import express from 'express'
import { getGroup, getGroups, postGroup, postJoin } from '../controllers/groupController.js'
import {
  deleteItem,
  patchItem,
  postItem,
  postSend,
} from '../controllers/itemController.js'
import { getOrder, postCancelOrder, postOrder } from '../controllers/orderController.js'
import { requireOpenOrder } from '../middleware/requireOpenOrder.js'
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
router.get('/:groupId/orders/:orderId', getOrder)

// These change an open order, so requireOpenOrder checks it first.
router.post('/:groupId/orders/:orderId/items', requireOpenOrder, postItem)
router.patch('/:groupId/orders/:orderId/items/:itemId', requireOpenOrder, patchItem)
router.delete('/:groupId/orders/:orderId/items/:itemId', requireOpenOrder, deleteItem)
router.post('/:groupId/orders/:orderId/send', requireOpenOrder, postSend)
router.post('/:groupId/orders/:orderId/cancel', requireOpenOrder, postCancelOrder)

export default router
