const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const authorise = require('../middleware/authorise');
const { productValidationRules, handleValidationErrors } = require('../middleware/validate');
const {
  getAllProducts, getProductById, createProduct,
  updateProduct, patchProduct, deleteProduct, getStats,
} = require('../controllers/productController');

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all products (public)
 *     tags: [Products]
 *     security: []
 *     responses:
 *       200:
 *         description: List of all products
 */
router.get('/', getAllProducts);

/**
 * @swagger
 * /api/products/stats:
 *   get:
 *     summary: Get product statistics (public)
 *     tags: [Products]
 *     security: []
 *     responses:
 *       200:
 *         description: Product stats
 */
router.get('/stats', getStats);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Get a single product by ID (public)
 *     tags: [Products]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product found
 *       404:
 *         description: Product not found
 */
router.get('/:id', getProductById);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create a product (user or admin)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, price]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Wireless Headphones
 *               price:
 *                 type: number
 *                 example: 99.99
 *               description:
 *                 type: string
 *                 example: Premium sound quality
 *               category:
 *                 type: string
 *                 example: Electronics
 *               stock:
 *                 type: integer
 *                 example: 20
 *     responses:
 *       201:
 *         description: Product created
 *       401:
 *         description: No token
 */
router.post('/', authMiddleware, authorise('user', 'admin'), productValidationRules, handleValidationErrors, createProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Update a product fully (admin only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               stock:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Product updated
 *       403:
 *         description: Admin only
 */
router.put('/:id', authMiddleware, authorise('admin'), productValidationRules, handleValidationErrors, updateProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   patch:
 *     summary: Partially update a product (user or admin)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               stock:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Product patched
 */
router.patch('/:id', authMiddleware, authorise('admin', 'user'), patchProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Delete a product (admin only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product deleted
 *       403:
 *         description: Admin only
 */
router.delete('/:id', authMiddleware, authorise('admin'), deleteProduct);

module.exports = router;