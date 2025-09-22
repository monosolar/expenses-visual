import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { cellsHeadersEng } from "./parser";

//const headersOrder = Object.keys(cellsHeaders).map((key) => key);
const headersOrder = [
  "id",
  "transactionDate",
  "operation",
  "amount",
  "currency",
  "category",
];

export default function TransactionTable({ transactions }) {
  return (
    <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
      <Table stickyHeader aria-label="scrollable table">
        <TableHead>
          <TableRow>
            {headersOrder.map((key) => (
              <TableCell key={key}>
                <b>{cellsHeadersEng[key]}</b>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {transactions.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.id}</TableCell>
              <TableCell>{row.transactionDate}</TableCell>
              <TableCell>
                <Box
                  sx={{
                    maxWidth: 300,
                    overflowX: "scroll",
                    whiteSpace: "nowrap",
                  }}
                >
                  {row.operation}
                </Box>
              </TableCell>
              <TableCell>{row.amount}</TableCell>
              <TableCell>{row.currency}</TableCell>
              <TableCell>{row.category}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
