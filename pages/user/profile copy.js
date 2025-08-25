import {
  Avatar,
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableRow,
  Modal,
  Button,
  TableCell,
  CardHeader,
  TextField,
  Stack,
  CssBaseline,
  Container,
  TableContainer,
  Paper,
  TableHead,
  TableBody,
} from "@mui/material";
import InfiniteScroll from "react-infinite-scroll-component";
import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/router";

export async function getServerSideProps(context) {
  const cookies = context.req.headers.cookie.split("=")[1];
  const user_id = cookies.split("%2C")[2];
  let userInformation;
  let history;
  try {
    userInformation = await axios.post(
      "http://localhost:3000/api/user/getBasicInfo",
      { user_id }
    );
    history = await axios.post("http://localhost:3000/api/user/getHistory", {
      user_id,
    });
  } catch (err) {
    console.log(err);
  }
  return {
    props: {
      information: userInformation.data,
      history: history.data.results,
    },
  };
}

export default function profile({ information, history }) {
  console.log(history);
  const [email, setEmail] = useState(information.email);
  const [emailError, setEmailError] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [username, setUsername] = useState(information.username);
  const [newUsername, setNewUsername] = useState("");
  const [password, setPassword] = useState(information.password);
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [anchorModalUsername, setAnchorModalUsername] = useState(false);
  const [anchorModalPassword, setAnchorModalPassword] = useState(false);
  const [anchorModalEmail, setAnchorModalEmail] = useState(false);
  const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 400,
    height: 450,
    p: 4,
  };

  const router = useRouter();

  async function handleUpdateUsername() {
    const response = await axios.post("/api/user/updateUsername", {
      user_id: information._id,
      newUsername,
    });
    if (response.status == 200) {
      setAnchorModalUsername(false);
      setUsername(newUsername);
      setNewUsername();
      const userSession = Cookies.get("userSession").split(",");
      userSession[0] = newUsername;
      const newUserSession = userSession.join(",");
      Cookies.set("userSession", newUserSession);
      router.replace("/user/profile/");
    } else {
      console.log("email not updated");
    }
  }
  /////////////// PASSWORD ///////////////
  async function handleUpdatePassword() {
    await axios.post("/api/user/updatePassword", {
      user_id: information._id,
      newPassword,
    });
    setPassword(newPassword);
    setNewPassword("");
    setConfirmPassword("");
    setAnchorModalPassword(false);
  }
  function handlePasswordEntry(passwordValue) {
    setNewPassword(passwordValue);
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
  /////////////// EMAIL///////////////
  async function handleUpdateEmail() {
    if (newEmail) {
      const response = await axios.post("/api/user/updateEmail", {
        user_id: information._id,
        newEmail,
      });
      if (response.status == 200) {
        setAnchorModalEmail(false);
        setEmail(newEmail);
        setNewEmail();
      } else {
        console.log("email not updated");
      }
    }
  }
  function handleEmailEntry(emailValue) {
    setNewEmail(emailValue);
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
    <>
      <Container component="main" maxWidth="xs">
        <CssBaseline />
        <Card>
          <CardContent>
            <Box
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Avatar style={{ width: "20%", height: "20%" }} />
              <br />
              <Typography variant="h3">{username}</Typography>
              <br />
              <br />
              <br />
              <Typography
                variant="h4"
                style={{ display: "flex", alignSelf: "flex-start" }}
              >
                Info
              </Typography>
              <Table>
                <TableRow>
                  <TableCell>Email</TableCell>
                  <TableCell>{email}</TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color="success"
                      onClick={() => setAnchorModalEmail(true)}
                    >
                      Change
                    </Button>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Username</TableCell>
                  <TableCell>{username}</TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color="success"
                      onClick={() => setAnchorModalUsername(true)}
                    >
                      Change
                    </Button>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Password</TableCell>
                  <TableCell>***********</TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color="success"
                      onClick={() => setAnchorModalPassword(true)}
                    >
                      Change
                    </Button>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Monthly points</TableCell>
                  <TableCell>{information.points}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Total points</TableCell>
                  <TableCell>{information.total_points}</TableCell>
                </TableRow>
              </Table>
            </Box>
          </CardContent>
        </Card>
      </Container>
      <Box
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <h2>Like/Dislike History</h2>
      </Box>

      <InfiniteScroll
        height="500px"
        dataLength={history.length}
        style={{ marginRight: "5%" }}
      >
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 380 }} aria-label="simple table" stickyHeader>
            <TableHead>
              <TableRow key="header">
                <TableCell>Offer id</TableCell>
                <TableCell align="center">Date</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.length > 0
                ? history.map((row, idx) => (
                    <TableRow
                      key={idx}
                      sx={{
                        "&:last-child td, &:last-child th": { border: 0 },
                      }}
                    >
                      <TableCell component="th" scope="row">
                        {row.offer_id}
                      </TableCell>
                      <TableCell align="center">{row.date}</TableCell>
                      <TableCell align="center">
                        {row.points == 5 ? "Like" : "Dislike"}
                      </TableCell>
                    </TableRow>
                  ))
                : null}
            </TableBody>
          </Table>
        </TableContainer>
      </InfiniteScroll>
      <Modal
        open={anchorModalEmail}
        onClose={() => setAnchorModalEmail(false)}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Card sx={style}>
          <CardHeader title="Update Email" />
          <CardContent>
            <Box
              style={{
                display: "flex",
                "justify-content": "center",
                "align-items": "center",
                "flex-direction": "column",
              }}
            >
              <Stack
                component="form"
                sx={{
                  width: "25ch",
                }}
                spacing={2}
                noValidate
                autoComplete="off"
              >
                <Typography
                  id="modal-modal-title"
                  variant="h6"
                  component="h2"
                />
                <TextField
                  id="outlined-basic"
                  value={email}
                  disabled
                  label="Email"
                  variant="outlined"
                  onChange={(e) => setEmail(e.target.value?.trim())}
                />
                <br />
                <TextField
                  error={!!emailError}
                  helperText={
                    emailError ? (
                      <>This does not correspond to a correct email format.</>
                    ) : (
                      ""
                    )
                  }
                  id="outlined-basic"
                  value={newEmail}
                  label="New Email"
                  type="email"
                  variant="outlined"
                  onChange={(e) => handleEmailEntry(e.target.value?.trim())}
                />
                <Button
                  onClick={handleUpdateEmail}
                  variant="contained"
                  disabled={!newEmail}
                >
                  Update
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Modal>
      <Modal
        open={anchorModalUsername}
        onClose={() => setAnchorModalUsername(false)}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Card sx={style}>
          <CardHeader title="Update Username" />
          <CardContent>
            <Box
              style={{
                display: "flex",
                "justify-content": "center",
                "align-items": "center",
                "flex-direction": "column",
              }}
            >
              <Stack
                component="form"
                sx={{
                  width: "25ch",
                }}
                spacing={2}
                noValidate
                autoComplete="off"
              >
                <Typography
                  id="modal-modal-title"
                  variant="h6"
                  component="h2"
                />
                <TextField
                  id="outlined-basic"
                  value={username}
                  disabled
                  label="Username"
                  variant="outlined"
                />
                <br />
                <TextField
                  id="outlined-basic"
                  value={newUsername}
                  label="New Username"
                  variant="outlined"
                  onChange={(e) => setNewUsername(e.target.value?.trim())}
                />
                <Button
                  onClick={handleUpdateUsername}
                  variant="contained"
                  disabled={!newUsername}
                >
                  Update
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Modal>
      <Modal
        open={anchorModalPassword}
        onClose={() => setAnchorModalPassword(false)}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Card sx={style}>
          <InfiniteScroll
            height="400px"
            dataLength={700}
            style={{ marginRight: "5%", width: "100%" }}
          >
            <CardHeader title="Update Password" />
            <CardContent>
              <Box
                style={{
                  display: "flex",
                  "justify-content": "center",
                  "align-items": "center",
                  "flex-direction": "column",
                }}
              >
                <Stack
                  component="form"
                  sx={{
                    width: "25ch",
                  }}
                  spacing={2}
                  noValidate
                  autoComplete="off"
                >
                  <Typography
                    id="modal-modal-title"
                    variant="h6"
                    component="h2"
                  />
                  <TextField
                    id="outlined-basic"
                    value={password}
                    disabled
                    type="password"
                    label="Password"
                    variant="outlined"
                    onChange={(e) => setPassword(e.target.value?.trim())}
                  />
                  <br />
                  <TextField
                    id="outlined-basic"
                    value={newPassword}
                    type="password"
                    label="New Password"
                    variant="outlined"
                    onChange={(e) =>
                      handlePasswordEntry(e.target.value?.trim())
                    }
                    error={!!passwordError}
                    helperText={
                      passwordError ? (
                        <>
                          Your password must satisfy the following conditions:{" "}
                          <br /> • Atleast 8 characters <br /> • Atleast one
                          capital letter <br /> • Atleast one number <br /> •
                          Atleast one special character ex. (#$*&@)
                        </>
                      ) : null
                    }
                  />
                  <TextField
                    id="outlined-basic"
                    value={confirmPassword}
                    type="password"
                    label="Confirm New Password"
                    variant="outlined"
                    error={
                      newPassword !== confirmPassword &&
                      newPassword !== "" &&
                      confirmPassword !== ""
                    }
                    helperText={
                      newPassword !== confirmPassword &&
                      newPassword !== "" &&
                      confirmPassword !== ""
                        ? "Passwords do not match."
                        : null
                    }
                    onChange={(e) => setConfirmPassword(e.target.value?.trim())}
                  />
                  <Button
                    onClick={handleUpdatePassword}
                    variant="contained"
                    disabled={
                      !(
                        password?.length > 0 &&
                        newPassword?.length > 0 &&
                        newPassword == confirmPassword &&
                        !passwordError
                      )
                    }
                  >
                    Update
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </InfiniteScroll>
        </Card>
      </Modal>
    </>
  );
}
