const PostModel = require('../models/post.model');
const ClubModel = require('../models/club.model');

const PostService = {
  async getClubPosts(clubId) {
    const club = await ClubModel.findById(clubId);
    if (!club) {
      throw new Error('Club not found');
    }
    return PostModel.findByClubId(clubId);
  },

  async getPostById(id) {
    const post = await PostModel.findById(id);
    if (!post) {
      throw new Error('Post not found');
    }
    return post;
  },

  async createPost(data, userId, clubId) {
    const club = await ClubModel.findById(clubId);
    if (!club) {
      throw new Error('Club not found');
    }

    // Only club manager can create posts
    if (club.manager_id !== userId) {
      throw new Error('Only the club manager can create posts');
    }

    return PostModel.create({
      ...data,
      club_id: clubId,
      created_by: userId,
    });
  },

  async updatePost(id, data, userId) {
    const post = await PostModel.findById(id);
    if (!post) {
      throw new Error('Post not found');
    }

    if (post.created_by !== userId) {
      throw new Error('Only the post author can update this post');
    }

    return PostModel.update(id, data);
  },

  async deletePost(id, userId) {
    const post = await PostModel.findById(id);
    if (!post) {
      throw new Error('Post not found');
    }

    if (post.created_by !== userId) {
      throw new Error('Only the post author can delete this post');
    }

    await PostModel.delete(id);
  },
};

module.exports = PostService;
