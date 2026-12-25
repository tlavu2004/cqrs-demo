import express from 'express'
import { createPost, addLike, deletePost } from './commands.ts'
import { getUserFeed, getPost } from './queries.ts'
import type { CreatePostBody, PostRow } from './types.ts'

const router = express.Router();

router.post<Record<string, never>, PostRow, CreatePostBody>('/posts', async (req, res) => {
  const { user_id, caption, image_url } = req.body;
  const post = await createPost(user_id, caption, image_url);
  res.json(post);
});

router.post('/posts/:id/like', async (req, res) => {
  await addLike(req.params.id);
  res.json({ success: true });
});

router.delete('/posts/:id', async (req, res) => {
  await deletePost(req.params.id);
  res.json({ success: true });
});

router.get('/feed/:userId', async (req, res) => {
  const feed = await getUserFeed(req.params.userId);
  res.json(feed);
});

router.get('/posts/:id', async (req, res) => {
  const post = await getPost(req.params.id);
  res.json(post);
});

export default router;
