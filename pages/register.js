import React, { useState } from "react";
import {
  Button,
  CssBaseline,
  TextField,
  Box,
  Typography,
  Container,
} from "@mui/material";
import axios from "axios";
import Link from "next/link";
import Copyright from "../components/Copyright";

export default function SignIn() {
  const [email, setEmail] = useState();
  const [password, setPassword] = useState();
  const [username, setUsername] = useState();
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [usernameError, setUsernameError] = useState(false);
  const [successfulRegister, setSuccessfulRegister] = useState(false);

  async function handleRegister(e) {
    if (email && password && username) {
      e.preventDefault();
      let result;
      try {
        result = await axios.post("/api/auth/register", {
          email,
          username,
          password,
        });
        if (result.status === 400) setUsernameError(true);
        else if (result.status === 200) {
          setSuccessfulRegister(true);
          setUsernameError(false);
        }
      } catch (err) {
        console.log(err);
        setUsernameError(true);
      }
    }
  }

  function handlePasswordEntry(passwordValue) {
    setPassword(passwordValue);
    if (
      !passwordValue.match(
        /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/g
      ) &&
      passwordValue.length !== 0
    ) {
      setPasswordError(true);
    } else {
      setPasswordError(false);
    }
  }

  function handleEmailEntry(emailValue) {
    setEmail(emailValue);
    if (
      !emailValue.match(
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/g
      ) &&
      emailValue.length !== 0
    ) {
      setEmailError(true);
    } else {
      setEmailError(false);
    }
  }

  return (
    <Container component="main" maxWidth="xs">
      <CssBaseline />
      <div>
        <Typography component="h1" variant="h5" style={{ textAlign: "center" }}>
          Sign Up
        </Typography>
        {usernameError && (
          <Typography
            component="h1"
            variant="subtitle1"
            style={{ textAlign: "center", color: "red" }}
          >
            Username already exists, try a different username.
          </Typography>
        )}
        {successfulRegister && (
          <Typography
            component="h1"
            variant="subtitle1"
            style={{ textAlign: "center", color: "green" }}
          >
            You have registered successfully! Please navigate to the login
            screen by clicking <Link href="/">here</Link>
          </Typography>
        )}
        <form method="post" onSubmit={handleRegister}>
          <TextField
            error={!!emailError}
            helperText={
              emailError ? (
                <>This does not correspond to a correct email format.</>
              ) : (
                ""
              )
            }
            variant="outlined"
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
            onChange={(e) => handleEmailEntry(e.target.value?.trim())}
          />
          <TextField
            variant="outlined"
            margin="normal"
            required
            fullWidth
            name="Username"
            label="Username"
            type="text"
            id="Username"
            onChange={(e) => setUsername(e.target.value?.trim())}
          />
          <TextField
            error={!!passwordError}
            helperText={
              passwordError ? (
                <>
                  Your password must satisfy the following conditions: <br /> •
                  Atleast 8 characters <br /> • Atleast one capital letter{" "}
                  <br /> • Atleast one number <br /> • Atleast one special
                  character ex. (#$*&@)
                </>
              ) : (
                ""
              )
            }
            variant="outlined"
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            onChange={(e) => handlePasswordEntry(e.target.value?.trim())}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            disabled={successfulRegister || !(email && password && username)}
            onClick={handleRegister}
          >
            Sign Up!
          </Button>
        </form>
      </div>
      <Box mt={8}>
        <Copyright />
      </Box>
    </Container>
  );
}
