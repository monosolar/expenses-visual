export const cellsHeaders = {
  transactionDate: "Дата транзакции",
  operation: "Операция",
  transaction: "Транзакция",
  amount: "Сумма",
  transactionAmount: "Сумма транзакции",
  currency: "Валюта",
  accountingDate: "Дата операции по счету",
  feeOrMoneyback: "Комиссия/Money-back",
  turnover: "Обороты по счету",
  digitalCard: "Цифровая карта",
  category: "Категория операции",
  blockedAmount: "Сумма блокировки",
  blockedCurrency: "Валюта",
};

const cellsCSVHeaders = Object.fromEntries(
  Object.entries(cellsHeaders).map(([key, value]) => [value, key])
);

export const cellsHeadersEng = {
  id: "ID",
  transactionDate: "Date",
  operation: "Operation",
  transaction: "Transaction",
  amount: "Amount",
  transactionAmount: "Amount",
  currency: "Currency",
  accountingDate: "Account Posting Date",
  feeOrMoneyback: "Fee / Refund",
  turnover: "Account Turnover",
  digitalCard: "Digital Card",
  category: "Category",
  blockedAmount: "Blocked Amount",
  blockedCurrency: "Blocked Currency",
};

const colorPalette = [
  "#1f77b4",
  "#ff7f0e",
  "#2ca02c",
  "#d62728",
  "#9467bd",
  "#8c564b",
  "#e377c2",
  "#7f7f7f",
  "#bcbd22",
  "#17becf",
  "#ff69b4",
  "#ffa500",
];

export const cellsHeadersColors = {};

Object.keys(cellsHeaders).forEach((key, index) => {
  cellsHeadersColors[key] = colorPalette[index % colorPalette.length];
});

const SPLIT_CHAR = ";";

export const parseCSV = (text) => {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const dateTimeRegex = /^\d{2}\.\d{2}\.\d{4} \d{2}:\d{2}:\d{2}/;

  const result = [];
  /* 
  [
    { id, isBlocked, length, transactions: ["..."], date(ms) }
  ];
  */
  let currentTable;
  let isTransactionsOpened = false;
  let propsOrder = [];

  function openCurrent(id = "unknown", isBlocked) {
    if (!currentTable) {
      currentTable = {
        id,
        isBlocked,
        transactions: [],
        date: Date.parse(new Date()),
      };
    }
  }

  function closeCurrent() {
    if (currentTable) {
      currentTable.length = currentTable.transactions.length;
      result.push(currentTable);
      currentTable = null;
    }

    isTransactionsOpened = false;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isTransactionLine = dateTimeRegex.test(line);

    if (line.startsWith("Операции по")) {
      closeCurrent();
      const [cardNumber] = line.match(/\d+$/);
      openCurrent(cardNumber, false);
    }

    if (line.startsWith("Заблокированные суммы по")) {
      closeCurrent();
      const [cardNumber] = line.match(/\d+$/);
      openCurrent(cardNumber, true);
    }

    if (isTransactionLine) {
      isTransactionsOpened = true;
      if (!currentTable) {
        openCurrent();
      }
      const lineArray = line.split(SPLIT_CHAR);
      const lineObj = propsOrder.reduce(
        (acc, key, i) => ({ [key]: lineArray[i].trim(), ...acc }),
        {}
      );
      lineObj.id = Math.random().toString(36).substring(2, 9);
      currentTable.transactions.push(lineObj);
    } else {
      if (line.startsWith(cellsHeaders.transactionDate)) {
        const lineArray = line.split(";").filter((header) => !!header);
        propsOrder = lineArray.map((csvProp) => cellsCSVHeaders[csvProp]);
      }

      if (currentTable && isTransactionsOpened) {
        closeCurrent();
      }
    }

    if (i === lines.length - 1) {
      if (currentTable) {
        closeCurrent();
      }
    }
  }

  return result;
};
