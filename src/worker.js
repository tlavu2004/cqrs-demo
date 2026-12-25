import { setTimeout as delay } from 'node:timers/promises'
import { consumeEvent } from './infra/mq.js'
import { projectPostEvent } from './posts/projection.js'

await consumeEvent(async (channel, msg) => {
  let event;
  try {
    event = JSON.parse(msg.content.toString());
  } catch (error) {
    console.error('Invalid post event JSON:', error);
    channel.nack(msg, false, false);
    return;
  }

  try {
    await projectPostEvent(event);
  } catch (error) {
    console.error('Post projection failed. Requeuing event:', error);
    await delay(1000);
    channel.nack(msg, false, true);
    return;
  }

  channel.ack(msg);
  console.log('Projected event:', event.type);
});

console.log('Event handler is running');
