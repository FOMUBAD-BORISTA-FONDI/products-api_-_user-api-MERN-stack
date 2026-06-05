const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const authorise = require('../middleware/authorise');
const { orderValidationRules, handleValidationErrors } = require('../middleware/validate');
const { placeOrder, getMyOrders, getAllOrders, updateOrderStatus } = require('../controllers/orderController');

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Place a new order (user or admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items]
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: "1"
 *                     quantity:
 *                       type: integer
 *                       example: 2
 *     responses:
 *       201:
 *         description: Order placed successfully
 *       400:
 *         description: Not enough stock
 *       401:
 *         description: No token
 */
router.post('/', authMiddleware, authorise('user', 'admin'), orderValidationRules, handleValidationErrors, placeOrder);

/**
 * @swagger
 * /api/orders/my-orders:
 *   get:
 *     summary: Get the logged-in user's orders
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's orders
 */
router.get('/my-orders', authMiddleware, authorise('user', 'admin'), getMyOrders);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get all orders (admin only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All orders
 *       403:
 *         description: Admin only
 */
router.get('/', authMiddleware, authorise('admin'), getAllOrders);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     summary: Update order status (admin only)
 *     tags: [Orders]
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
 *               status:
 *                 type: string
 *                 enum: [pending, processing, shipped, delivered, cancelled]
 *                 example: shipped
 *     responses:
 *       200:
 *         description: Status updated
 *       403:
 *         description: Admin only
 */
router.patch('/:id/status', authMiddleware, authorise('admin'), updateOrderStatus);

module.exports = router;