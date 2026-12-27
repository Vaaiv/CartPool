import express from 'express'
import { getProducts } from '../controllers/productController.js'

const router = express.Router()

// index.js adds /api/products in front, so '/' here means /api/products.
router.get('/', getProducts)

export default router
