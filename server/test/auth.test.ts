import { test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { generateToken, verifyToken, verifyTokenSafe, refreshToken } from '../src/utils/auth';

test('generateToken round-trips through verifyToken', () => {
  const token = generateToken({ id: 'alice', role: 'teacher' });
  const payload = verifyToken(token);
  assert.equal(payload.id, 'alice');
  assert.equal(payload.role, 'teacher');
  assert.ok(payload.exp && payload.exp > Date.now() / 1000);
});

test('verifyToken rejects garbage and bad roles', () => {
  assert.throws(() => verifyToken('not-a-token'), /Invalid token/);
  const badRole = jwt.sign({ id: 'mallory', role: 'admin' }, 'some-other-secret');
  assert.equal(verifyTokenSafe(badRole).valid, false);
});

test('verifyToken rejects expired client tokens', () => {
  const header = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';
  const body = Buffer.from(JSON.stringify({ id: 'bob', role: 'student', exp: 1 })).toString('base64');
  assert.equal(verifyTokenSafe(`${header}.${body}.signature`).valid, false);
});

test('refreshToken issues a fresh server-signed token', async () => {
  const fresh = await refreshToken(generateToken({ id: 'carol', role: 'student' }));
  const payload = verifyToken(fresh);
  assert.equal(payload.id, 'carol');
  assert.equal(payload.role, 'student');
});
