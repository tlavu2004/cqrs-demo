import { consumeEvent } from './infra/mq.js'
import { projectPostEvent } from './posts/projection.js'

consumeEvent(async (channel, msg) => {
  const event = JSON.parse(msg.content.toString());
  console.log('Event:', event);
  channel.ack(msg);
  await projectPostEvent(event);
});

console.log('Event handler is running');
