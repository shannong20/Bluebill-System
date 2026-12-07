const express = require('express');
const rateLimit = require('express-rate-limit');
const env = require('../config/env');
const controller = require('../controllers/auth.controller');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const { auth } = require('../validators');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

router.post('/login', authLimiter, validate(auth.login), controller.login);
router.post('/register', authLimiter, protect, authorize('admin'), validate(auth.register), controller.register);
router.get('/me', protect, controller.me);

module.exports = router;
