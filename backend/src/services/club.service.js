const ClubModel = require('../models/club.model');
const MembershipModel = require('../models/membership.model');
const UserModel = require('../models/user.model');

const ClubService = {
  async getAllClubs() {
    return ClubModel.findAll();
  },

  async getClubById(id) {
    const club = await ClubModel.findById(id);
    if (!club) {
      throw new Error('Club not found');
    }
    return club;
  },

  async createClub(data, userId) {
    return ClubModel.create({
      ...data,
      created_by: userId,
    });
  },

  async updateClub(id, data) {
    const club = await ClubModel.findById(id);
    if (!club) {
      throw new Error('Club not found');
    }
    return ClubModel.update(id, data);
  },

  async deleteClub(id) {
    const club = await ClubModel.findById(id);
    if (!club) {
      throw new Error('Club not found');
    }
    await ClubModel.delete(id);
  },

  async assignManager(clubId, managerId) {
    const club = await ClubModel.findById(clubId);
    if (!club) {
      throw new Error('Club not found');
    }

    const manager = await UserModel.findById(managerId);
    if (!manager) {
      throw new Error('User not found');
    }

    return ClubModel.assignManager(clubId, managerId);
  },

  async joinClub(clubId, userId) {
    const club = await ClubModel.findById(clubId);
    if (!club) {
      throw new Error('Club not found');
    }

    const existingMembership = await MembershipModel.findByUserAndClub(userId, clubId);
    if (existingMembership) {
      throw new Error('Already a member of this club');
    }

    return MembershipModel.create(userId, clubId);
  },

  async leaveClub(clubId, userId) {
    const membership = await MembershipModel.findByUserAndClub(userId, clubId);
    if (!membership) {
      throw new Error('Not a member of this club');
    }

    await MembershipModel.delete(userId, clubId);
  },

  async getClubMembers(clubId) {
    const club = await ClubModel.findById(clubId);
    if (!club) {
      throw new Error('Club not found');
    }
    return ClubModel.getMembers(clubId);
  },

  async getUserClubs(userId) {
    return MembershipModel.getUserClubs(userId);
  },

  async checkMembership(clubId, userId) {
    const membership = await MembershipModel.findByUserAndClub(userId, clubId);
    return !!membership;
  },
};

module.exports = ClubService;
