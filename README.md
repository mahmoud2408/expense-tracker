# Expense Tracker

A Vue 3 single-page app for recording income and expenses, reviewing transaction history, and seeing the current balance. Vite serves the app and builds its production assets.

## Run locally

Use Node.js 24 and npm. From the repository root:

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Open the URL printed by Vite. Add a description and a positive amount for income or a negative amount for an expense. The form accepts a decimal point and up to two fractional digits. The history includes a delete button for each transaction.

## Architecture and storage

`src/App.vue` owns the reactive transaction list and derives the balance and totals. Components render the form, history and totals. `src/transactions.js` validates input and serializes the list. The Node tests cover this module and use an in-memory storage object.

The app stores records under the `transactions` key in browser local storage. Records stay within the browser profile and site origin. Changes are temporary when the app cannot read or write storage, and the page displays the storage status. Clear browser storage only after copying any records you want to keep. The app has no user accounts, synchronization, backed-up history, or server configuration.
