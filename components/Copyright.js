import React from "react";
import { Typography } from "@mui/material";
import Link from "next/link";

export default function AppFooter() {
  return (
    <div>
      <Typography variant="body2" color="textSecondary" align="center">
        {"Copyright © "}
        <Link color="inherit" href="https://material-ui.com/">
          Super Offers
        </Link>{" "}
        {new Date().getFullYear()}.
      </Typography>
    </div>
  );
}
