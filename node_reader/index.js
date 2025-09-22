/* 
import fs from "fs";
import iconv from "iconv-lite";
import { parseCSV } from "../src/parser.js";

const raw = fs.readFileSync("../public/Vpsk.csv");
const text = iconv.decode(raw, "win1251");
const tables = parseCSV(text);

fs.writeFileSync("../public/output.json", JSON.stringify(tables), "utf8");
console.log("JSON saved to output.json");
 */

import { writeFileSync } from "fs";
import { readFile } from "fs/promises";
import { glob } from "glob";
import iconv from "iconv-lite";
import { parseCSV } from "../src/parser.js";

const tables = [];

async function readMaskedFiles(folder, pattern) {
  const files = await glob(`${folder}/${pattern}`);

  for (const file of files) {
    const buffer = await readFile(file);
    const content = iconv.decode(buffer, "win1251");
    tables.push(...parseCSV(content));
  }
}

readMaskedFiles("../public/vpsk", "*.csv").then(() => {
  console.log("All files processed", tables);
  writeFileSync("../public/output.json", JSON.stringify(tables), "utf8");
  console.log("JSON saved to output.json");
});
