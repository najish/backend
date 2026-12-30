const router = require('express').Router();

const { protectAdmin } = require('../middleware/admin/authMiddleware');

router.get('/create-category', (req, res) => {
    return res.send("you have permission to create category");
});

module.exports = router;