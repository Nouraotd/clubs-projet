const PostService = require('../services/post.service');

const PostController = {
  async getClubPosts(req, res) {
    try {
      const posts = await PostService.getClubPosts(req.params.clubId);
      res.json(posts);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async getPostById(req, res) {
    try {
      const post = await PostService.getPostById(req.params.id);
      res.json(post);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  },

  async createPost(req, res) {
    try {
      const { title, content } = req.body;
      const clubId = req.params.clubId;

      if (!title || !content) {
        return res.status(400).json({ error: 'Title and content are required' });
      }

      const post = await PostService.createPost({ title, content }, req.user.id, clubId);
      res.status(201).json(post);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async updatePost(req, res) {
    try {
      const { title, content } = req.body;
      const post = await PostService.updatePost(req.params.id, { title, content }, req.user.id);
      res.json(post);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async deletePost(req, res) {
    try {
      await PostService.deletePost(req.params.id, req.user.id);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
};

module.exports = PostController;
