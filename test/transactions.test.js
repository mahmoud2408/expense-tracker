import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTransaction, readTransactions, writeTransactions } from '../src/transactions.js';

test('accepts a trimmed description and a signed amount', () => {
  assert.deepEqual(parseTransaction(' lunch ', '-12.50'), { text: 'lunch', amount: -12.5 });
  assert.deepEqual(parseTransaction('refund', '+.25'), { text: 'refund', amount: 0.25 });
});

test('rejects partial, zero, non-finite, and unsafe amounts', () => {
  for (const amount of ['5abc', 'Infinity', '0', '1e2', '1.234', '', '9007199254740991']) {
    assert.equal(parseTransaction('test', amount), null);
  }
  assert.equal(parseTransaction(' ', '1'), null);
});

test('round-trips saved transactions with legacy numeric and new string IDs', () => {
  const entries = [
    { id: 8, text: 'old', amount: -15 },
    { id: '18-92', text: 'new', amount: 15 },
  ];
  const storage = {
    value: null,
    getItem() { return this.value; },
    setItem(key, value) { assert.equal(key, 'transactions'); this.value = value; },
  };
  assert.deepEqual(readTransactions(storage), []);
  writeTransactions(storage, entries);
  assert.deepEqual(readTransactions(storage), entries);
});

test('invalid saved data stays available for recovery', () => {
  for (const value of ['{', '{}', '[{"id":1,"text":"unknown","amount":null}]']) {
    const storage = { getItem: () => value, setItem: () => assert.fail('Unexpected write') };
    assert.throws(() => readTransactions(storage));
  }
});
