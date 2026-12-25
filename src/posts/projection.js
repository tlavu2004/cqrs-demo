import db from '../infra/db.js'
import redis from '../infra/redis.js'

export async function projectPostEvent(event) {
  if (event.type === 'PostDeleted') {
    await redis.del(`post:${event.postId}`);
    return;
  }

  if (event.type !== 'PostCreated' && event.type !== 'PostLiked') return;

  const created = event.type === 'PostCreated';
  const postId = created ? event.post.id : event.postId;
  const { rows: [post] } = await db.query('SELECT likes FROM posts WHERE id = $1', [postId]);
  if (!post) return;

  const postKey = `post:${postId}`;
  if (!created) {
    if (await redis.exists(postKey)) await redis.hSet(postKey, 'likes', post.likes);
    return;
  }

  const feedKey = `feed:${event.post.user_id}`;
  await redis.multi()
    .hSet(postKey, { ...event.post, likes: post.likes })
    .lRem(feedKey, 0, String(postId))
    .lPush(feedKey, String(postId))
    .lTrim(feedKey, 0, 99)
    .exec();
}
