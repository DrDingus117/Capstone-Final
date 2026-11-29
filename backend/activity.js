// "Recent activity" feed, kept in the linked-list queue from structures/queue.js.
// New events are enqueued at the back (O(1)); when more than MAX are stored, the oldest
// is dequeued from the front (O(1)). A linked list suits this: both ends are cheap.
// The feed lives in memory, so it starts empty each time the API restarts.
const { LinkedListQueue } = require('./structures/queue');

const MAX = 10;
const log = new LinkedListQueue();

function describe(method, url) {
  const parts = url.split('?')[0].split('/').filter(Boolean); // e.g. ['api', 'topics', '5', 'comments']
  const kind = parts[1] === 'comments' || parts[3] === 'comments'
    ? 'comment'
    : { topics: 'topic', resources: 'resource', centers: 'center' }[parts[1]] || parts[1];
  const verb = { POST: 'Added', PUT: 'Edited', DELETE: 'Deleted' }[method] || method;
  return `${verb} a ${kind}`;
}

function record(method, url) {
  log.enqueue({ text: describe(method, url), at: new Date().toISOString() });
  while (log.size > MAX) log.dequeue();
}

// Newest first
function recent() {
  return [...log].reverse();
}

module.exports = { record, recent, describe, MAX };
