import amqp from 'amqplib'
import dotenv from 'dotenv'

dotenv.config();

const QUEUE_NAME = 'post_events';

export async function publishEvent(event) {
  const conn = await amqp.connect(process.env.MQ_URL);
  const ch = await conn.createChannel();
  await ch.assertQueue(QUEUE_NAME);
  ch.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(event)));
  await ch.close();
  conn.close();
}

export async function consumeEvent(handler) {
  const conn = await amqp.connect(process.env.MQ_URL);
  const ch = await conn.createChannel();
  await ch.assertQueue(QUEUE_NAME);
  await ch.prefetch(1);
  await ch.consume(QUEUE_NAME, (msg) => {
    if (msg) handler(ch, msg).catch((error) => {
      console.error('Post event consumer failed:', error);
      process.exit(1);
    });
  });
}