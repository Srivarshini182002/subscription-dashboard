const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe, refreshToken } = require('../controllers/authController'); // Check if verifyToken is needed if I separate it
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/refresh', refreshToken);
router.get('/profile', protect, getMe);

module.exports = router;
