import { test } from 'node:test';
import assert from 'node:assert/strict';
import Poll, { IPollDocument } from '../src/models/Poll';
import { PollState } from '../src/types/poll';
import { serializePoll } from '../src/utils/serializers';

// Build an in-memory poll whose save() resolves without a database.
const livePoll = (): IPollDocument => {
  const poll = new Poll({
    question: 'Best transport for realtime?',
    options: ['WebSocket', 'Long polling'],
    createdBy: 'teacher-1',
    state: PollState.LIVE,
  });
  poll.results = new Map([['WebSocket', 0], ['Long polling', 0]]);
  (poll as unknown as { save: () => Promise<IPollDocument> }).save = async () => poll;
  return poll;
};

test('addVote counts a vote and records the voter', async () => {
  const poll = livePoll();
  await poll.addVote('student-1', 'WebSocket');
  assert.equal(poll.results.get('WebSocket'), 1);
  assert.deepEqual([...poll.votedUsers], ['student-1']);
});

test('addVote enforces one vote per student', async () => {
  const poll = livePoll();
  await poll.addVote('student-1', 'WebSocket');
  await assert.rejects(poll.addVote('student-1', 'Long polling'), /already voted/);
});

test('addVote rejects unknown options and inactive polls', async () => {
  const poll = livePoll();
  await assert.rejects(poll.addVote('student-2', 'Carrier pigeon'), /Invalid option/);
  poll.state = PollState.DRAFT;
  await assert.rejects(poll.addVote('student-2', 'WebSocket'), /not active/);
});

test('serializePoll exposes id and a plain results object', async () => {
  const poll = livePoll();
  await poll.addVote('student-3', 'Long polling');
  const out = serializePoll(poll);
  assert.equal(out.id, String(poll._id));
  assert.equal(out._id, undefined);
  assert.deepEqual(out.results, { WebSocket: 0, 'Long polling': 1 });
});
