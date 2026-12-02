export function parseTransaction(text, amountText) {
  const description = text.trim();
  const rawAmount = amountText.trim();
  if (!description || !/^[+-]?(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(rawAmount)) {
    return null;
  }

  const amount = Number(rawAmount);
  if (!amount || !Number.isSafeInteger(Math.round(amount * 100))) {
    return null;
  }

  return { text: description, amount };
}

export function readTransactions(storage) {
  const raw = storage.getItem('transactions');
  if (raw === null) {
    return [];
  }
  const records = JSON.parse(raw);
  if (!Array.isArray(records) || !records.every(isStoredTransaction)) {
    throw new TypeError('Invalid transaction records');
  }
  return records;
}

function isStoredTransaction(record) {
  return (
    record &&
    (Number.isSafeInteger(record.id) || typeof record.id === 'string') &&
    typeof record.text === 'string' &&
    Number.isFinite(record.amount)
  );
}

export function writeTransactions(storage, records) {
  storage.setItem('transactions', JSON.stringify(records));
}
