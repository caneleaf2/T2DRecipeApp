import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { validateChatRequest } from './validation.js';

describe('validateChatRequest', () => {
  it('accepts and trims valid user and assistant messages', () => {
    const result = validateChatRequest({
      messages: [
        { role: 'user', content: '  Hello  ' },
        { role: 'assistant', content: 'Hi there' },
        { role: 'user', content: ' Find chicken  ' },
      ],
    });

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.deepEqual(result.messages, [
        { role: 'user', content: 'Hello' },
        { role: 'assistant', content: 'Hi there' },
        { role: 'user', content: 'Find chicken' },
      ]);
    }
  });

  it('rejects a missing or empty messages array', () => {
    assert.equal(validateChatRequest({}).ok, false);
    assert.equal(validateChatRequest({ messages: [] }).ok, false);
    assert.equal(validateChatRequest(null).ok, false);
  });

  it('rejects more than 10 messages', () => {
    const messages = Array.from({ length: 11 }, (_, index) => ({
      role: index % 2 === 0 ? 'user' : 'assistant',
      content: `message ${index}`,
    }));
    const result = validateChatRequest({ messages });
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /maximum of 10/i);
  });

  it('rejects invalid roles, non-string content, and empty content', () => {
    assert.equal(validateChatRequest({ messages: [{ role: 'system', content: 'x' }] }).ok, false);
    assert.equal(validateChatRequest({ messages: [{ role: 'user', content: 123 }] }).ok, false);
    assert.equal(validateChatRequest({ messages: [{ role: 'user', content: '   ' }] }).ok, false);
  });

  it('rejects messages longer than 2,000 characters', () => {
    const result = validateChatRequest({
      messages: [{ role: 'user', content: 'a'.repeat(2001) }],
    });
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /at most 2000/i);
  });

  it('rejects conversations whose total content exceeds 12,000 characters', () => {
    const messages = Array.from({ length: 7 }, (_, index) => ({
      role: index % 2 === 0 ? 'user' : 'assistant',
      content: 'a'.repeat(1900),
    }));
    const result = validateChatRequest({ messages });
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /at most 12000/i);
  });

  it('requires the first message to be from the user', () => {
    const result = validateChatRequest({
      messages: [
        { role: 'assistant', content: 'Hello' },
        { role: 'user', content: 'Hi' },
      ],
    });
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /first message must be from the user/i);
  });

  it('requires the final message to be from the user', () => {
    const result = validateChatRequest({
      messages: [
        { role: 'user', content: 'Hi' },
        { role: 'assistant', content: 'Hello' },
      ],
    });
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /last message must be from the user/i);
  });
});
