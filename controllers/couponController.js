
'use strict';

const { Coupon } = require('../models');
const AppError = require('../utils/AppError');

const toCents = (amount) => Math.round(Number(amount) * 100);

const fromCents = (amount) => Number((amount / 100).toFixed(2));

const validateCoupon = async (req, res) => {
  const { coupon_code, order_amount } = req.body;

  // Validate request
  if (!coupon_code || typeof coupon_code !== 'string') {
    throw new AppError(
      'Coupon code is required.',
      400,
      'COUPON_CODE_REQUIRED'
    );
  }

  const amount = Number(order_amount);

  if (
    order_amount === undefined ||
    order_amount === null ||
    !Number.isFinite(amount) ||
    amount < 0
  ) {
    throw new AppError(
      'A valid order amount is required.',
      400,
      'INVALID_ORDER_AMOUNT'
    );
  }

  const normalizedCode = coupon_code.trim().toUpperCase();

  const coupon = await Coupon.findOne({
    where: {
      coupon_code: normalizedCode,
      is_active: true
    }
  });

  if (!coupon) {
    throw new AppError(
      'Invalid or inactive coupon.',
      404,
      'COUPON_NOT_FOUND'
    );
  }

  const now = new Date();

  // Check start date
  if (coupon.starts_at && now < new Date(coupon.starts_at)) {
    throw new AppError(
      'This coupon is not active yet.',
      400,
      'COUPON_NOT_STARTED'
    );
  }

  // Check expiry date
  if (coupon.expires_at && now > new Date(coupon.expires_at)) {
    throw new AppError(
      'This coupon has expired.',
      400,
      'COUPON_EXPIRED'
    );
  }

  // Check usage limit
  if (
    coupon.usage_limit !== null &&
    coupon.used_count >= coupon.usage_limit
  ) {
    throw new AppError(
      'Coupon usage limit has been reached.',
      400,
      'COUPON_USAGE_LIMIT_REACHED'
    );
  }

  const orderAmountCents = toCents(amount);
  const minimumAmountCents = toCents(coupon.minimum_order_amount);

  // Check minimum order amount
  if (orderAmountCents < minimumAmountCents) {
    throw new AppError(
      `Minimum order amount for this coupon is ${fromCents(minimumAmountCents)}.`,
      400,
      'MINIMUM_ORDER_AMOUNT_NOT_MET'
    );
  }

  const discountValue = Number(coupon.discount_value);

  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    throw new AppError(
      'Coupon has an invalid discount configuration.',
      500,
      'INVALID_COUPON_CONFIGURATION'
    );
  }

  let discountCents;

  if (coupon.discount_type === 'percentage') {
    if (discountValue > 100) {
      throw new AppError(
        'Percentage discount cannot exceed 100.',
        500,
        'INVALID_COUPON_CONFIGURATION'
      );
    }

    discountCents = Math.round(
      (orderAmountCents * discountValue) / 100
    );
  } else if (coupon.discount_type === 'fixed') {
    discountCents = toCents(discountValue);
  } else {
    throw new AppError(
      'Unsupported coupon discount type.',
      500,
      'UNSUPPORTED_DISCOUNT_TYPE'
    );
  }

  // Apply maximum discount cap
  if (coupon.maximum_discount_amount !== null) {
    const maximumDiscountCents = toCents(
      coupon.maximum_discount_amount
    );

    discountCents = Math.min(
      discountCents,
      maximumDiscountCents
    );
  }

  // Discount cannot exceed the order amount
  discountCents = Math.min(
    discountCents,
    orderAmountCents
  );

  const finalAmountCents = orderAmountCents - discountCents;

  return res.status(200).json({
    success: true,
    message: 'Coupon applied successfully.',
    data: {
      coupon: {
        id: coupon.id,
        coupon_code: coupon.coupon_code,
        description: coupon.description,
        discount_type: coupon.discount_type,
        discount_value: Number(coupon.discount_value)
      },
      calculation: {
        order_amount: fromCents(orderAmountCents),
        discount_amount: fromCents(discountCents),
        final_amount: fromCents(finalAmountCents)
      }
    }
  });
};

module.exports = {
  validateCoupon
};
