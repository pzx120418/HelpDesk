const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const userController = require('../controllers/userController');

router.use(authMiddleware.isLoggedIn);
router.use(authMiddleware.hasRole('admin'));

router.get('/users', userController.listUsers);
router.get('/users/add', userController.showAddUser);
router.post('/users/add', userController.handleAddUser);

module.exports = router;

