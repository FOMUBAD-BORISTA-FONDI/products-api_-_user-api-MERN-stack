const express = require('express');
const router = express.Router();

const { registerRules, loginRules, handleValidationErrors } = require('../middleware/validate');
const authMiddleware = require('../middleware/authMiddleware');
const authorise = require('../middleware/authorise');
const { register, login, getMe, getAllUsers, promoteUser } = require('../controllers/authController');

// Public
router.post('/register', registerRules, handleValidationErrors, register);
router.post('/login', loginRules, handleValidationErrors, login);

// Protected
router.get('/me', authMiddleware, getMe);

// Admin only
router.get('/users', authMiddleware, authorise('admin'), getAllUsers);
router.patch('/promote/:email', authMiddleware, authorise('admin'), promoteUser);

// Dev helper — promote without auth (REMOVE IN PRODUCTION)
router.patch('/dev/promote/:email', promoteUser);

module.exports = router;