import express from 'express'
import { getProducts } from '../controllers/productController.js'
import { requireUser } from '../middleware/requireUser.js'

const router = express.Router()

// index.js adds /api/products in front, so '/' here means /api/products.
// Each search uses up our SerpApi limit, so only logged-in users can search.
router.get('/', requireUser, getProducts)

export default router
