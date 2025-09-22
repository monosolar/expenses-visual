import { Box, Grid, Stack } from "@mui/material";
import { format } from "date-fns";
import { useEffect } from "react";
//import data from "../public/output.json"; // adjust path as needed
import "./App.css";
import useTransactionStore from "./store";
import TableItem from "./TableItem";
import TransactionTable from "./TransactionTable";
import { getUnified } from "./transformUnify";
import { CARD_NAMES, getCategoriesSums } from "./utils";

function App() {
  const { tables, setTables } = useTransactionStore();

  useEffect(() => {
    fetch("/output.json")
      .then((res) => res.text())
      .then((text) => {
        const tables = JSON.parse(text);

        const unique = Object.values(
          tables.reduce((acc, obj) => {
            acc[`${obj.id}${obj.isBlocked}`] = obj;
            return acc;
          }, {})
        );

        const unified = getUnified(unique);

        setTables(unified);
      });
  }, [setTables]);

  return (
    <>
      <Stack direction="row" gap={2} sx={{ mb: 3 }}>
        <Box>File {tables.length}</Box>
      </Stack>

      <Grid container spacing={2}>
        {getUnified(tables).map(({ id, isBlocked, transactions, date }) => (
          <TableItem>
            <Stack
              key={`${id}${isBlocked}`}
              direction="row"
              gap={2}
              sx={{ mb: 4 }}
            >
              <Stack sx={{ flex: "0 0 50%" }}>
                <Stack direction="row" gap={2} sx={{ mb: 1 }}>
                  <Box>{id}</Box>
                  <Box>{CARD_NAMES[id]}</Box>
                  {isBlocked && <Box>Blocked</Box>}
                  <Box>
                    {date && format(new Date(date), "dd.MM.yy HH:mm:ss")}
                  </Box>
                   <Box>Length: {transactions.length}</Box>
                </Stack>

                <TransactionTable transactions={transactions} />
              </Stack>

              <Box sx={{ flex: "0 0 50%", maxHeight: 500 }}>
                {(() => {
                  const categoriesSum = getCategoriesSums(transactions);

                  return (
                    <>
                      {/*  <CategoryPieChart categoriesSums={categoriesSum} /> */}

                      <Stack>
                        {Object.entries(categoriesSum).map(([key, value]) => {
                          return (
                            <Box key={key} textAlign="initial">
                              {`${key}: ${value.toFixed(2)}`}
                            </Box>
                          );
                        })}
                      </Stack>
                    </>
                  );
                })()}
              </Box>
            </Stack>
          </TableItem>
        ))}
      </Grid>
    </>
  );
}

export default App;
