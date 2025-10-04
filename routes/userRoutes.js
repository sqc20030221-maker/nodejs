const express = require('express');
const {
  registerUser,
  loginUser,
  getAllUsers,
  getUserById
} = require('../controllers/userController');
const auth = require('../middleware/auth');

const router = express.Router();

// 公开路由
router.post('/register', registerUser);
router.post('/login', loginUser);

// 受保护的路由
router.get('/', auth, getAllUsers);
router.get('/:id', auth, getUserById);

module.exports = router;