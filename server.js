import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'
import { createPost, addLike, deletePost } from './commands.js'
import { getUserFeed, getPost } from './queries.js'

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.post('/posts', async (req, res) => {
  const { user_id, caption, image_url } = req.body;
  const post = await createPost(user_id, caption, image_url);
  res.json(post);
});

app.post('/posts/:id/like', async (req, res) => {
  await addLike(req.params.id);
  res.json({ success: true });
});

app.delete('/posts/:id', async (req, res) => {
  await deletePost(req.params.id);
  res.json({ success: true });
});

app.get('/feed/:userId', async (req, res) => {
  const feed = await getUserFeed(req.params.userId);
  res.json(feed);
});

app.get('/posts/:id', async (req, res) => {
  const post = await getPost(req.params.id);
  res.json(post);
});

const port = process.env.PORT;
app.listen(port, () => console.log(`Server is listening on port ${port}`));
