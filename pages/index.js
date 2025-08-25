import React, { useState } from "react";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Link from "@mui/material/Link";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import axios from "axios";
import Router, { useRouter } from "next/router";
import Cookies from "js-cookie";
import Copyright from "../components/Copyright";

export default function SignIn() {
  const [usernameEmail, setUsernameEmail] = useState();
  const [password, setPassword] = useState();
  const [failureMessage, setFailureMessage] = useState(false);
  const router = useRouter();
  async function handleSignIn(e) {
    e.preventDefault();
    console.log(usernameEmail, password);
    let response;
    try {
      response = await axios.post("/api/auth/login", { usernameEmail, password });
      console.log(response.status);
      console.log(response.data);

      if (response.status == 200) {
        setFailureMessage(null);
        Cookies.set(
          "userSession",
          `${response.data.username},${response.data.isAdmin},${response.data.id}`
        );
        if (!response.data.isAdmin) router.replace("/user/home");
        else if (response.data.isAdmin) router.replace("/admin/home");
      }
    } catch (err) {
      console.log("login failed");
      console.log(err);
      setFailureMessage("Wrong credentials, please try again");
    }
  }
  return (
    <Container component="main" maxWidth="xs">
      <CssBaseline />
      <div>
        <Box
          display="flex"
          flexDirection="column"
          textAlign="center"
          justifyContent="center"
        >
          <Typography component="h1" variant="h5">
            Welcome to Super Offers
          </Typography>
        </Box>

        <form method="post" onSubmit={handleSignIn}>
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            id="usernameEmail"
            label="Username or Email Address"
            name="usernameEmail"
            autoComplete="usernameEmail"
            autoFocus
            onChange={(e) => setUsernameEmail(e.target.value?.trim())}
          />
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value?.trim())}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            disabled={!(usernameEmail && password)}
            onClick={handleSignIn}
          >
            Sign In
          </Button>
          <Grid container alignItems="center" justifyContent="center">
            <Grid item>
              <Link href="/register" variant="body2">
                Don&apos;t have an account? Sign Up
              </Link>
            </Grid>
          </Grid>
        </form>
        {failureMessage && (
          <Box style={{ display: "flex", paddingLeft: "20%" }}>
            <Typography variant="subtitle1" style={{ color: "red" }}>
              {failureMessage}
            </Typography>
          </Box>
        )}
      </div>
      <Box mt={8}>
        <Copyright />
      </Box>
    </Container>
  );
}
