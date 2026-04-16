const express = require('express');
const userRoutes = require('./user.routes');
const authRoutes = require('./auth.routes');
const taskRoutes = require('./task.routes');
const commentRoutes = require('./comment.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/tasks', taskRoutes);
router.use('/comments', commentRoutes);

module.exports = router;
