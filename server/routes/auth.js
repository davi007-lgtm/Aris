const express = require('express');
const { login, register } = require('../controllers/authController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/login', login);
router.post('/register', verifyToken, isAdmin, register); // Solo admin puede registrar

module.exports = router;
