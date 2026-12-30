const router = require('express').Router();
const {Customer} = require('../models')

const {login, signup} = require('../controllers/adminController')

router.post("/login",login);


router.post("/signup",signup);


module.exports = router;