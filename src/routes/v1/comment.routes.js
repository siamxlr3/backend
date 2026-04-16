const express = require('express');
const router = express.Router({ mergeParams: true }); // Merge params allows grabbing :task_id from parent routers if mounted there
const commentController = require('../../controllers/comment.controller');
const { authMiddleware } = require('../../middlewares/authMiddleware');

router.use(authMiddleware);

// Routes scoped to explicitly require a task_id constraint
router.route('/task/:task_id')
    .get(commentController.getComments)
    .post(commentController.createComment);

router.route('/:id')
    .delete(commentController.deleteComment);

module.exports = router;
