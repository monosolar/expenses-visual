export const CARD_NAMES = {
  "0979": "DepoEUR",
  "4360": "USD",
  "1424": "subBYN",
  "5450": "DepoUSD",
  "5320": "ApplePay",
  "9051": "BYN Visa",
  "6795": "BYN Master",
  "7055": "Empty",
  "0146": "Ira 1",
  "5641": "Ira 2",
  "7235": "Ira Alpha",
  "7411": "Ira Belarusbank",
};

export const getTransformedQuantity = (quantity) => {
  const replaced = String(quantity).replace(",", ".");
  const num = Number(replaced);
  return num;
};

export const getCategoriesSums = (transactions) =>
  transactions.reduce((acc, item) => {
    const category = item.category || "unknown";
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category] += getTransformedQuantity(item.amount);
    return acc;
  }, {});
