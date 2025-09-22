export const getUnified = (rawTables) => {
  const tables = JSON.parse(JSON.stringify(rawTables));

  tables.forEach((table) => {
    table.transactions.forEach((transaction) => {
      if (table.isBlocked) {
        transaction.amount = transaction.transactionAmount;
        transaction.operation = transaction.transaction;
      }
      transaction.currency = transaction.blockedCurrency;
    });
  });

  return tables;
};
