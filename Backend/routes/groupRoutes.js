import express from 'express'
import { getGroup, getGroups, postGroup, postJoin } from '../controllers/groupController.js'
import {
  postAskTime,
  postFinish,
  postFound,
  postGiveTime,
  postMissing,
  postReceived,
  postSend,
  requireStarter,
} from '../controllers/checkController.js'
import { deleteItem, patchItem, postItem } from '../controllers/itemController.js'
import {
  getOrder,
  postBill,
  postCancelOrder,
  postDone,
  postOrder,
} from '../controllers/orderController.js'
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
router.post('/:groupId/orders/:orderId/cancel', requireOpenOrder, postCancelOrder)
router.post('/:groupId/orders/:orderId/done', requireOpenOrder, postDone)

// Checking the items at Walmart. All but ask-time are only for the starter.
const starterOnly = [requireOpenOrder, requireStarter]
router.post('/:groupId/orders/:orderId/send', starterOnly, postSend)
router.post('/:groupId/orders/:orderId/missing', starterOnly, postMissing)
router.post('/:groupId/orders/:orderId/items/:itemId/found', starterOnly, postFound)
router.post('/:groupId/orders/:orderId/give-time', starterOnly, postGiveTime)
router.post('/:groupId/orders/:orderId/finish', starterOnly, postFinish)
router.post('/:groupId/orders/:orderId/ask-time', requireOpenOrder, postAskTime)

// On the bill, after ordering. These two check the starter themselves.
router.post('/:groupId/orders/:orderId/bill', postBill)
router.post('/:groupId/orders/:orderId/items/:itemId/received', postReceived)

export default router
