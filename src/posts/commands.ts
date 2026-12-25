import db from '../infra/db.js'
import { publishEvent } from '../infra/mq.js'
import type { PostEvent, PostId, PostRow } from './types.ts'

export async function createPost(userId: PostId, caption: string, imageUrl: string) {
  const res = await db.query<PostRow>(
    'INSERT INTO posts (user_id, caption, image_url) VALUES ($1, $2, $3) RETURNING *',
    [userId, caption, imageUrl]
  );
  const post = res.rows[0];
  await publishEvent({ type: 'PostCreated', post } satisfies PostEvent);
  return post;
}

export async function addLike(postId: PostId) {
  await db.query('UPDATE posts SET likes = likes + 1 WHERE id = $1', [postId]);
  await publishEvent({ type: 'PostLiked', postId } satisfies PostEvent);
}

export async function deletePost(postId: PostId) {
  const res = await db.query<PostRow>('SELECT * FROM posts WHERE id = $1', [postId]);
  await db.query('DELETE FROM posts WHERE id = $1', [postId]);
  if (res.rows[0]) await publishEvent({ type: 'PostDeleted', postId } satisfies PostEvent);
}
