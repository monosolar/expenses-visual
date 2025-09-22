import fs from "fs";
import iconv from "iconv-lite";

const raw = fs.readFileSync("../public/Vpsk.csv");
const text = iconv.decode(raw, "win1251");


const lines = text
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);

const summary = {
  accounts: [],
  blocked: [],
  totals: null,
};

let currentAccount = null;
let inBlocked = false;

for (let line of lines) {
  if (line.startsWith("Операции по")) {
    if (currentAccount) summary.accounts.push(currentAccount);
    const cardNumber = line.match(/Операции по \.*(\d+)/);
    currentAccount = {
      account: cardNumber?.[1] ?? null,
      transactions: [],
      summary: null,
    };
    inBlocked = false;
    continue;
  }

  if (line.startsWith("Заблокированные суммы по")) {
    if (currentAccount) summary.accounts.push(currentAccount);
    const cardNumber = line.match(/Заблокированные суммы по \.*(\d+)/);
    currentAccount = { account: cardNumber?.[1] ?? null, blocked: [] };
    inBlocked = true;
    continue;
  }

  if (line.startsWith("Всего по контракту")) {
    continue; // skip header
  }

  if (line.startsWith("Всего в данной валюте")) {
    inBlocked = false;
    currentAccount = null;
    continue;
  }

  // Parse totals
  if (/^\*\d/.test(line) && !inBlocked && !currentAccount) {
    const parts = line.split(";").filter(Boolean);
    summary.totals = {
      credited: parts[0],
      debited: parts[1],
      commission: parts[2],
      balance: parts[3],
    };
    continue;
  }

  // Account summary row
  if (/^\*/.test(line) && currentAccount && !inBlocked) {
    const parts = line.split(";").filter(Boolean);
    currentAccount.summary = {
      credited: parts[0],
      debited: parts[1],
      commission: parts[2],
      balance: parts[3],
    };
    continue;
  }

  // Blocked transaction row
  if (inBlocked && !line.startsWith("Дата транзакции")) {
    const parts = line.split(";");
    if (parts.length >= 8) {
      currentAccount.blocked.push({
        date: parts[0],
        description: parts[1],
        transactionAmount: parts[2],
        transactionCurrency: parts[3],
        blockedAmount: parts[4],
        blockedCurrency: parts[5],
        card: parts[6] || null,
        category: parts[7] || null,
      });
    }
    continue;
  }

  // Transaction row
  if (currentAccount && !inBlocked && !line.startsWith("Дата транзакции")) {
    const parts = line.split(";");
    if (parts.length >= 9) {
      currentAccount.transactions.push({
        date: parts[0],
        description: parts[1],
        amount: parts[2],
        currency: parts[3],
        postedDate: parts[4],
        commission: parts[5],
        turnover: parts[6],
        card: parts[7] || null,
        category: parts[8] || null,
      });
    }
  }
}

// Push last account
if (currentAccount && !inBlocked) summary.accounts.push(currentAccount);

console.log(summary);
