<template>
  <Header />
  <div class="container">
    <p v-if="storageWarning" role="status">{{ storageWarning }}</p>
    <Balance :total="total" />
    <IncomeExpenses :income="+income" :expenses="+expenses" />
    <TransactionList
      :transactions="transactions"
      @transactionDeleted="handleTransactionDeleted"
    />
    <AddTransaction @transactionSubmitted="handleTransactionSubmitted" />
  </div>
</template>

<script setup>
import Header from './components/Header.vue';
import Balance from './components/Balance.vue';
import IncomeExpenses from './components/IncomeExpenses.vue';
import TransactionList from './components/TransactionList.vue';
import AddTransaction from './components/AddTransaction.vue';

import { ref, computed, onMounted } from 'vue';

import { useToast } from 'vue-toastification';
import { readTransactions, writeTransactions } from './transactions.js';

const toast = useToast();

const transactions = ref([]);
const storageWarning = ref('');

onMounted(() => {
  try {
    transactions.value = readTransactions(window.localStorage);
  } catch {
    storageWarning.value = 'Saved transactions could not be loaded. Changes will stay in this tab.';
  }
});

// Get total
const total = computed(() => {
  return transactions.value.reduce((acc, transaction) => {
    return acc + transaction.amount;
  }, 0);
});

// Get income
const income = computed(() => {
  return transactions.value
    .filter((transaction) => transaction.amount > 0)
    .reduce((acc, transaction) => acc + transaction.amount, 0)
    .toFixed(2);
});

// Get expenses
const expenses = computed(() => {
  return transactions.value
    .filter((transaction) => transaction.amount < 0)
    .reduce((acc, transaction) => acc + transaction.amount, 0)
    .toFixed(2);
});

const handleTransactionSubmitted = (transaction) => {
  const id = crypto.getRandomValues(new Uint32Array(2)).join('-');
  transactions.value.push({ id, ...transaction });
  saveTransactions('Transaction added.');
};

const handleTransactionDeleted = (id) => {
  transactions.value = transactions.value.filter((transaction) => transaction.id !== id);
  saveTransactions('Transaction deleted.');
};

function saveTransactions(successMessage) {
  if (storageWarning.value) {
    return;
  }
  try {
    writeTransactions(window.localStorage, transactions.value);
    toast.success(successMessage);
  } catch {
    storageWarning.value = 'Transactions could not be saved. Changes will stay in this tab.';
  }
}
</script>
