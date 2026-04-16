const express = require('express');
const userController = require('../../controllers/user.controller');
const { authMiddleware } = require('../../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware); // Protect all user routes

router.route('/')
    .get(userController.getUsers)
    .post(userController.createUser);

router.route('/:id')
    .get(userController.getUser)
    .put(userController.updateUser)
    .delete(userController.deleteUser);

module.exports = router;
