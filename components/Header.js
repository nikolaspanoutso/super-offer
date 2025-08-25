import React, { useState } from 'react';
import MenuIcon from '@mui/icons-material/Menu';
import {
  Menu,
  MenuItem,
  Box,
  Avatar,
  Button,
  Typography,
  Toolbar,
  IconButton,
  AppBar,
} from "@mui/material";
import Link from "next/link";
import axios from "axios";
import router from "next/router";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import Cookies from "js-cookie";

export default function Header({ user, changeUserState, isAdmin }) {

  console.log(user, isAdmin)


  const [anchorEl, setAnchorEl] = useState(null);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  async function handleLogout() {
    const resp = await axios.post("/api/auth/logout");
    console.log(resp);
    changeUserState(null);
    router.push("/");
  }


  return (
    <AppBar position="static" style={{backgroundColor: "#6B8F8D", marginBottom: "10px"}}>
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Offer Finder
        </Typography>

        <div>
          {user !== null ?
            <>
              <Box style={{ marginLeft: "68%" }}>
                <Button
                  color="inherit"
                  aria-controls="simple-menu"
                  aria-haspopup="true"
                  onClick={handleClick}
                  style={{ textTransform: "none" }}
                  startIcon={<Avatar />}
                  endIcon={<ArrowDropDownIcon />}
                />
                <Menu
                  id="simple-menu"
                  anchorEl={anchorEl}
                  keepMounted
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                >
                  <MenuItem>
                    <Link href={"/user/profile/"}>
                      Profile
                    </Link>
                  </MenuItem>
                  {isAdmin === "true" && (
                    <>
                      <MenuItem>
                        <Link href={"/admin/home"}>
                          Admin Page
                        </Link>
                      </MenuItem>
                      <MenuItem>
                        <Link href={"/admin/map"}>
                          Admin Map
                        </Link>
                      </MenuItem>
                    </>)}
                  <MenuItem onClick={handleLogout}>Logout</MenuItem>
                </Menu>
              </Box>
            </>
            : null}
        </div>
      </Toolbar>
    </AppBar>
  );
}