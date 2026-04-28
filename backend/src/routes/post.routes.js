const express = require('express');
const router = express.Router();
const PostController = require('../controllers/post.controller');
const { authMiddleware, managerOrAdmin } = require('../middleware/auth.middleware');

// Get club posts (public for club members)
router.get('/club/:clubId', authMiddleware, PostController.getClubPosts);

// Get single post
router.get('/:id', authMiddleware, PostController.getPostById);

// Create post (manager only - checked in service)
router.post('/club/:clubId', authMiddleware, PostController.createPost);

// Update post (author only - checked in service)
router.put('/:id', authMiddleware, PostController.updatePost);

// Delete post (author only - checked in service)
router.delete('/:id', authMiddleware, PostController.deletePost);

module.exports = router;
