const AuthService = require('../services/auth.service');
const UserModel = require('../models/user.model');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = AuthService.verifyToken(token);

    const user = await UserModel.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

const managerOrAdmin = async (req, res, next) => {
  const ClubModel = require('../models/club.model');
  const clubId = req.params.clubId || req.body.clubId;

  if (req.user.role === 'admin') {
    return next();
  }

  if (clubId) {
    const club = await ClubModel.findById(clubId);
    if (club && club.manager_id === req.user.id) {
      return next();
    }
  }

  return res.status(403).json({ error: 'Manager or admin access required' });
};

module.exports = { authMiddleware, adminOnly, managerOrAdmin };
