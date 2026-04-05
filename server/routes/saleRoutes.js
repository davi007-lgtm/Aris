const express = require('express');
const { createSale, getSalesByDay } = require('../controllers/saleController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/day', verifyToken, isAdmin, getSalesByDay);
router.post('/', verifyToken, createSale);

module.exports = router;
