const express = require('express');
const router = express.Router();
const taskController = require('../../controllers/task.controller');
const { authMiddleware } = require('../../middlewares/authMiddleware');

// Mount global protection wrapper over tasks
router.use(authMiddleware);

router.route('/')
    .get(taskController.getTasks)
    .post(taskController.createTask);

router.route('/:id')
    .get(taskController.getTask)
    .patch(taskController.updateTask)
    .delete(taskController.deleteTask);

module.exports = router;
