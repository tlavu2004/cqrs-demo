import { consumeEvent } from './infra/mq.js'
import redis from './infra/redis.js'

consumeEvent(async (channel, msg) => {
  const event = JSON.parse(msg.content.toString());
  console.log('Event:', event);
  channel.ack(msg);

  if (event.type === 'PostCreated') {
    await redis.hSet(`post:${event.post.id}`, event.post);
    // Fan-out to followers (simplified: own feed)
    await redis.lPush(`feed:${event.post.user_id}`, event.post.id.toString());
    await redis.lTrim(`feed:${event.post.user_id}`, 0, 99); // Keep top 100
  } else if (event.type === 'PostLiked') {
    const post = await redis.hGetAll(`post:${event.postId}`);
    if (post.id) await redis.hSet(`post:${event.postId}`, 'likes', parseInt(post.likes || 0) + 1);
  } else if (event.type === 'PostDeleted') {
    await redis.del(`post:${event.postId}`);
  }
});

console.log('Event handler is running');
