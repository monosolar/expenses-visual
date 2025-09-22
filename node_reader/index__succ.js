import fs from "fs";
import iconv from "iconv-lite";

const raw = fs.readFileSync("../public/Vpsk.csv");
const text = iconv.decode(raw, "win1251");

const lines = text
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);

const dateTimeRegex = /^\d{2}\.\d{2}\.\d{4} \d{2}:\d{2}:\d{2}/;

const result = [];
let currentTransactions;
let isTransactionsOpened = false;

function openCurrent(id, isIncoming) {
  if (!currentTransactions) {
    currentTransactions = [];
  }
  result.push(id);
  result.push(isIncoming);
}

function closeCurrent() {
  if (currentTransactions) {
    result.push(currentTransactions);
    result.push(currentTransactions.length);
    currentTransactions = null;
  }

  isTransactionsOpened = false;
}

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const isTransactionLine = dateTimeRegex.test(line);

  if (line.startsWith("Операции по")) {
    closeCurrent();
    const [cardNumber] = line.match(/\d+$/);
    openCurrent(cardNumber, true);
  }

  if (line.startsWith("Заблокированные суммы по")) {
    closeCurrent();
    const [cardNumber] = line.match(/\d+$/);
    openCurrent(cardNumber, false);
  }

  if (isTransactionLine) {
    isTransactionsOpened = true;
    if (!currentTransactions) {
      currentTransactions = [];
    }
    currentTransactions.push(line);
  } else {
    if (currentTransactions && isTransactionsOpened) {
      closeCurrent();
    }
  }

  if (i === lines.length - 1) {
    if (currentTransactions) {
      closeCurrent();
    }
  }
}

fs.writeFileSync("output.json", JSON.stringify(result), "utf8");
console.log("JSON saved to output.json");
