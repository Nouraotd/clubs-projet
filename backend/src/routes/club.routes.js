const express = require('express');
const router = express.Router();
const ClubController = require('../controllers/club.controller');
const { authMiddleware, adminOnly, managerOrAdmin } = require('../middleware/auth.middleware');

// Public routes
router.get('/', ClubController.getAllClubs);
router.get('/:id', authMiddleware, ClubController.getClubById);
router.get('/:id/members', authMiddleware, ClubController.getClubMembers);

// Protected routes - Any authenticated user
router.get('/user/my-clubs', authMiddleware, ClubController.getUserClubs);
router.post('/:id/join', authMiddleware, ClubController.joinClub);
router.delete('/:id/leave', authMiddleware, ClubController.leaveClub);

// Admin only routes
router.post('/', authMiddleware, adminOnly, ClubController.createClub);
router.put('/:id', authMiddleware, adminOnly, ClubController.updateClub);
router.delete('/:id', authMiddleware, adminOnly, ClubController.deleteClub);
router.put('/:id/manager', authMiddleware, adminOnly, ClubController.assignManager);

module.exports = router;
