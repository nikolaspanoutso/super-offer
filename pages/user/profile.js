import {
  Avatar,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  TextField,
  Container,
  Grid,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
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
  const [username, setUsername] = useState(information.username);
  const [password, setPassword] = useState(information.password);
  const [passwordError, setPasswordError] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");

  const router = useRouter();


  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);



  async function handleUpdateUsername(newUsername) {
    const response = await axios.post("/api/user/updateUsername", {
      user_id: information._id,
      newUsername,
    });
    if (response.status == 200) {
      setUsername(newUsername);
      const userSession = Cookies.get("userSession").split(",");
      userSession[0] = newUsername;
      const newUserSession = userSession.join(",");
      Cookies.set("userSession", newUserSession);
      router.replace("/user/profile/");
    } else {
      console.log("email not updated");
    }
  }

  async function handleUpdateEmail(newEmail) {
    if (newEmail) {
      const response = await axios.post("/api/user/updateEmail", {
        user_id: information._id,
        newEmail,
      });
      if (response.status == 200) {
        setEmail(newEmail);
      } else {
        console.log("email not updated");
      }
    }
  }


  function handleEmailEntry(newEmail) {
    setEmail(newEmail);
    if (
      !newEmail.match(
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/g
      ) &&
      newEmail.length !== 0
    ) {
      setEmailError(true);
    } else {
      setEmailError(false);
    }
  }

  async function handleUpdatePassword(newPassword) {
    await axios.post("/api/user/updatePassword", {
      user_id: information._id,
      newPassword,
    });
    setPassword(newPassword);
    setConfirmPassword("");
  }

  function handlePasswordEntry(newPassword) {
    setPassword(newPassword);
    if (
      !newPassword.match(
        /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/g
      ) &&
      newPassword.length !== 0
    ) {
      setPasswordError(true);
    } else {
      setPasswordError(false);
    }
  }

  const handleEditClick = (field) => {
    if (field == "username") {
      setIsEditingUsername(true);
    } else if (field == "email") {
      setIsEditingEmail(true);
    } else if (field == "password") {
      setIsEditingPassword(true);
    }
  };

  const handleSaveClick = (field) => {
    if (field == "username") {
      handleUpdateUsername(username)
      setIsEditingUsername(false);
    } else if (field == "email") {
      handleUpdateEmail(email)
      setIsEditingEmail(false);
    } else if (field == "password") {
      handleUpdatePassword(password)
      setIsEditingPassword(false);
    }
  };

  const handleInputChange = (event, field) => {
    if (field == "username") {
      setUsername(event.target.value)
    } else if (field == "email") {
      setEmail(event.target.value)
      handleEmailEntry(event.target.value)
    } else if (field == "password") {
      setPassword(event.target.value)
      handlePasswordEntry(event.target.value)
    }
  };

  return (
    <div style={{"minHeight": "92.5vh"}}>
      <Grid container spacing={2}>
        <Grid item xs={5}>
          <Container component="main" width="400px" style={{ paddingTop: "20px" }}>
            <Card>
              <CardContent>
                <Box
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <Avatar style={{ width: "20%", height: "20%" }} src="/me.png" />
                  
                  <Typography variant="h3" style={{padding: "20px"}}>{username}</Typography>
                  
                  {/* /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////// */}
                  <Grid container spacing={2}>
                    <Grid item xs={3}><Typography variant="h6">Username:</Typography></Grid>
                    <Grid item xs={7}>
                      {isEditingUsername ? (
                        <TextField
                          value={username}
                          onChange={(e) => handleInputChange(e, "username")}
                          variant="outlined"
                          fullWidth
                        />
                      ) : (
                        <Typography variant="h5">{username}</Typography>
                      )}
                    </Grid>

                    <Grid item xs={2}>
                      {isEditingUsername ? (
                        <Button variant="contained" onClick={() => handleSaveClick("username")}>
                          Save
                        </Button>
                      ) : (
                        <Button variant="contained" onClick={() => handleEditClick("username")}>
                          Edit
                        </Button>
                      )}
                    </Grid>
                    {/* /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////// */}
                    <Grid item xs={3}><Typography variant="h6">Email:</Typography></Grid>
                    <Grid item xs={7}>
                      {isEditingEmail ? (
                        <TextField
                          value={email}
                          onChange={(e) => handleInputChange(e, "email")}
                          variant="outlined"
                          fullWidth
                          error={!!emailError}
                          helperText={
                            emailError ? (
                              <>This does not correspond to a correct email format.</>
                            ) : (
                              ""
                            )
                          }
                        />
                      ) : (
                        <Typography variant="h5">{email}</Typography>
                      )}
                    </Grid>

                    <Grid item xs={2}>
                      {isEditingEmail ? (
                        <Button variant="contained" onClick={() => handleSaveClick("email")}>
                          Save
                        </Button>
                      ) : (
                        <Button variant="contained" onClick={() => handleEditClick("email")}>
                          Edit
                        </Button>
                      )}
                    </Grid>
                    {/* /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////// */}
                    <Grid item xs={3}><Typography variant="h6">Password:</Typography></Grid>
                    <Grid item xs={7}>
                      {isEditingPassword ? (
                        <TextField
                          value={password}
                          onChange={(e) => handleInputChange(e, "password")}
                          variant="outlined"
                          fullWidth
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
                      ) : (
                        <Typography variant="h5">{password}</Typography>
                      )}
                    </Grid>

                    <Grid item xs={2}>
                      {isEditingPassword ? (
                        <Button variant="contained" onClick={() => handleSaveClick("password")}>
                          Save
                        </Button>
                      ) : (
                        <Button variant="contained" onClick={() => handleEditClick("password")}>
                          Edit
                        </Button>
                      )}
                    </Grid>

                  </Grid>
                </Box>
              </CardContent>
            </Card>
          </Container>
        </Grid>
        <Grid item xs={7}>
          <InfiniteScroll
            height="500px"
            dataLength={history.length}
            style={{ paddingTop: "20px" }}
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
        </Grid>
      </Grid>
    </div>
  );
}
