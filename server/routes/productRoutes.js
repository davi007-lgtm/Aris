const express = require('express');
const { getProducts, getProductByBarcode, createProduct, updateProduct, deleteProduct, upload } = require('../controllers/productController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', verifyToken, getProducts);
router.get('/barcode/:code', verifyToken, getProductByBarcode); // CRITICAL: For scanner
router.post('/', verifyToken, isAdmin, upload.single('imagen'), createProduct);
router.put('/:id', verifyToken, isAdmin, upload.single('imagen'), updateProduct);
router.delete('/:id', verifyToken, isAdmin, deleteProduct);

module.exports = router;
