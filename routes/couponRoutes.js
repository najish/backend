
'use strict';

const express = require('express');

const router = express.Router();

const { validateCoupon } = require('../controllers/couponController');
const { authenticate } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');

router.use(authenticate);

router.post(
  '/validate',
  asyncHandler(validateCoupon)
);

module.exports = router;
