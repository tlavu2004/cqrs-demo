import { createClient } from 'redis'
import dotenv from 'dotenv'

dotenv.config();

const redis = createClient({ url: process.env.REDIS_URL });
redis.on('error', (error) => console.error('Redis error:', error));
redis.connect().catch((error) => console.error('Redis connection failed:', error));

export default redis;