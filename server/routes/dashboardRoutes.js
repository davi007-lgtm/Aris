const express = require('express');
const { getStats } = require('../controllers/dashboardController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/stats', verifyToken, isAdmin, getStats);

module.exports = router;
