import db from '../infra/db.js'
import { publishEvent } from '../infra/mq.js'

export async function createPost(userId, caption, imageUrl) {
  const res = await db.query(
    'INSERT INTO posts (user_id, caption, image_url) VALUES ($1, $2, $3) RETURNING *',
    [userId, caption, imageUrl]
  );
  const post = res.rows[0];
  await publishEvent({ type: 'PostCreated', post });
  return post;
}

export async function addLike(postId) {
  await db.query('UPDATE posts SET likes = likes + 1 WHERE id = $1', [postId]);
  await publishEvent({ type: 'PostLiked', postId });
}

export async function deletePost(postId) {
  const res = await db.query('SELECT * FROM posts WHERE id = $1', [postId]);
  await db.query('DELETE FROM posts WHERE id = $1', [postId]);
  if (res.rows[0]) await publishEvent({ type: 'PostDeleted', postId: postId });
}
