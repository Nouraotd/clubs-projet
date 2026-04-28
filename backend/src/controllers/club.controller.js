const ClubService = require('../services/club.service');

const ClubController = {
  async getAllClubs(req, res) {
    try {
      const clubs = await ClubService.getAllClubs();
      res.json(clubs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getClubById(req, res) {
    try {
      const club = await ClubService.getClubById(req.params.id);
      
      // Check if user is a member
      let isMember = false;
      if (req.user) {
        isMember = await ClubService.checkMembership(req.params.id, req.user.id);
      }
      
      res.json({ ...club, isMember });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  },

  async createClub(req, res) {
    try {
      const { name, description } = req.body;

      if (!name) {
        return res.status(400).json({ error: 'Club name is required' });
      }

      const club = await ClubService.createClub({ name, description }, req.user.id);
      res.status(201).json(club);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async updateClub(req, res) {
    try {
      const { name, description } = req.body;
      const club = await ClubService.updateClub(req.params.id, { name, description });
      res.json(club);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async deleteClub(req, res) {
    try {
      await ClubService.deleteClub(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async assignManager(req, res) {
    try {
      const { managerId } = req.body;

      if (!managerId) {
        return res.status(400).json({ error: 'Manager ID is required' });
      }

      const club = await ClubService.assignManager(req.params.id, managerId);
      res.json(club);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async joinClub(req, res) {
    try {
      const membership = await ClubService.joinClub(req.params.id, req.user.id);
      res.status(201).json(membership);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async leaveClub(req, res) {
    try {
      await ClubService.leaveClub(req.params.id, req.user.id);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async getClubMembers(req, res) {
    try {
      const members = await ClubService.getClubMembers(req.params.id);
      res.json(members);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async getUserClubs(req, res) {
    try {
      const clubs = await ClubService.getUserClubs(req.user.id);
      res.json(clubs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = ClubController;
