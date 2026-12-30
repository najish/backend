const router = require('express').Router();

const {
    protectAdmin
} = require('../../middleware/admin/authMiddleware');

const {
    authorize
} = require('../../middleware/admin/authorizationMiddleware');

const {
    login,
    signup
} = require('../../controllers/admin/adminAuthController');


// Public route
router.post('/login', login);


// Only SUPER_ADMIN can create another ADMIN
router.post('/signup', protectAdmin, authorize('super_admin'), signup);


module.exports = router;