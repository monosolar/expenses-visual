import { CheckBox, CheckBoxOutlineBlank } from "@mui/icons-material";
import { Box, Grid, Stack } from "@mui/material";
import { useState } from "react";

export default function TableItem({ children }) {
  const [selected, setSelected] = useState(false);

  return (
    <>
      <Grid size={1}>
        <Stack
          direction="row"
          justifyContent="center"
          onClick={() => setSelected(!selected)}
        >
          {selected ? <CheckBox /> : <CheckBoxOutlineBlank />}
        </Stack>
      </Grid>
      <Grid size={11}>
        <Box>{children}</Box>
      </Grid>
    </>
  );
}
