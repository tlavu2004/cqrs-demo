import redis from '../infra/redis.js'
import type { PostId } from './types.ts'

// export async function getUserFeed(userId) {
//   return await redis.lRange(`feed:${userId}`, 0, -1);
// }

export async function getPost(postId: PostId) {
  return await redis.hGetAll(`post:${postId}`);
}

// export async function getUserFeed(userId) {
//   const feed = await redis.lRange(`feed:${userId}`, 0, -1);
//   const validPosts = [];
//   for (const postJson of feed) {
//     const post = JSON.parse(postJson);
//     const fullPost = await redis.hGetAll(`post:${post.id}`);
//     if (fullPost.id) validPosts.push(fullPost); // Exists
//   }
//   return validPosts; // ~100 HGETALL calls
// }

// export async function getUserFeed(userId) {
//   const feed = await redis.lRange(`feed:${userId}`, 0, -1);
//   const postIds = feed.map(p => JSON.parse(p).id);

//   // Single pipeline: check all 100 at once
//   const pipeline = redis.multi();
//   postIds.forEach(id => pipeline.hGetAll(`post:${id}`));
//   const posts = await pipeline.exec();

//   return posts.filter(p => p); // Keep valid ones
// }

export async function getUserFeed(userId: PostId) {
  const postIds = await redis.lRange(`feed:${userId}`, 0, -1);
  const pipeline = redis.multi();
  postIds.forEach(id => pipeline.hGetAll(`post:${id}`));
  const posts = await pipeline.exec();
  return posts.filter(post => post && typeof post === 'object' && 'id' in post && post.id);
}
