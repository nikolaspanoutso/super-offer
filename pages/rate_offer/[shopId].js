/* eslint-disable react/jsx-props-no-spreading */
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Table,
  TableRow,
  TableCell,
  TableHead,
  TableBody,
  TableContainer,
  Container,
  Paper,
  Modal,
  IconButton,
} from "@mui/material";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import React, { useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import Image from "next/image";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 500,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: "25px"
};
export async function getServerSideProps(context) {
  const cookies = context.req.headers.cookie.split("=")[1];
  const current_user_id = cookies.split("%2C")[2];
  const { shopId } = context.params;

  let offers;
  let shopName;
  try {
    offers = await axios.post("http://localhost:3000/api/offers/get", {
      shopId: shopId,
    });
  } catch (err) {
    console.log(err);
  }
  try {
    shopName = await axios.post("http://localhost:3000/api/poi/getSingle", {
      shopId: shopId,
    });
  } catch (err) {
    console.log(err);
  }

  return {
    props: {
      offers: offers.data.offersDetails,
      current_user_id: current_user_id,
      shopName: shopName.data.results
    },
  };
}

export default function profile({ offers, current_user_id, shopName }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(offers)
  const [modalInformation, setModelInformation] = useState();
  function handleOpen(information) {
    setModelInformation(information);
    setOpen(true);
  }
  const handleClose = () => setOpen(false);

  async function handleLike(information) {
    try {
      offers = await axios.post("http://localhost:3000/api/offers/like", {
        user_id: information.user_id,
        offer_id: information._id,
        current_user_id: current_user_id,
      });
    } catch (err) {
      console.log(err);
    }
  }

  async function handleDislike(information) {
    try {
      offers = await axios.post("http://localhost:3000/api/offers/dislike", {
        user_id: information.user_id,
        offer_id: information._id,
        current_user_id: current_user_id,
      });
    } catch (err) {
      console.log(err);
    }
  }

  async function handleStockUpdate(row, action) {
    handleEdit(row._id)
    console.log(row._id, action)
    try {
      offers = await axios.post("http://localhost:3000/api/offers/stockUpdate", {
        offerId: row._id,
        action
      });
    } catch (err) {
      console.log(err);
    }
  }

  const handleEdit = (id) => {
    const updatedData = data.map((row) => {
      if (row._id === id) {
        return {
          ...row,
          stock: !row.stock
        };
      }
      return row;
    });
  
    setData(updatedData);
  };
  

  return (
    <Container>
      <Box
        display="flex"
        flexDirection="column"
        textAlign="center"
        justifyContent="center"
      >
        <Typography component="h1" variant="h5" style={{ padding: "20px" }}>
          Welcome to Super Offers of <b>{shopName}</b>
        </Typography>
      </Box>
      <Card elevation={0}>
        <CardContent>
          <Box
            style={{
              display: "flex",
              "justify-content": "center",
              "align-items": "center",
              "flex-direction": "column",
            }}
          >
            <InfiniteScroll
              height="500px"
              dataLength={offers.length}
              style={{ marginRight: "5%", width: "100%" }}
            >
              <TableContainer component={Paper}>
                <Table
                  sx={{ minWidth: 380 }}
                  aria-label="simple table"
                  stickyHeader
                >
                  <TableHead>
                    <TableRow key="header">
                      {[
                        "name",
                        "price",
                        "date",
                        "likes",
                        "dislikes",
                        "crit 1",
                        "crit 2",
                        "stock",
                        "actions",
                        "reaction",
                        "stock_update"
                      ].map((title) => (
                        <TableCell align="left" key={title}>
                          {title}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.map((row, idx) => (
                      <TableRow
                        key={idx}
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                        }}
                      >
                        <TableCell
                          component="th"
                          scope="row"
                          key={idx}
                          align="right"
                        >
                          {row.product_details.name}
                        </TableCell>
                        {[
                          "price",
                          "date",
                          "likes",
                          "dislikes",
                          "crit1",
                          "crit2",
                        ].map((attr, idx) => (
                          <TableCell
                            component="th"
                            scope="row"
                            key={idx}
                            align="center"
                          >
                            {row[attr]}
                          </TableCell>
                        ))}
                        <TableCell
                          component="th"
                          scope="row"
                          key={"stock"}
                          align="center"
                        >
                          {row.stock ? "In stock" : "Out of stock"}
                        </TableCell>
                        <TableCell
                          component="th"
                          scope="row"
                          key={"inspect"}
                          align="center"
                        >
                          <Button onClick={() => handleOpen(row)}>
                            Inspect
                          </Button>
                        </TableCell>
                        <TableCell key={"actions"}>
                          {row.stock ? (
                            <>
                              <IconButton
                                aria-label="delete"
                                onClick={() => handleLike(row)}
                              >
                                <ThumbUpIcon color="primary" />
                              </IconButton>
                              <IconButton
                                aria-label="delete"
                                onClick={() => handleDislike(row)}
                              >
                                <ThumbDownIcon color="primary" />
                              </IconButton>
                            </>
                          ) : (
                            <>
                              <IconButton aria-label="delete">
                                <ThumbUpIcon color="" />
                              </IconButton>
                              <IconButton aria-label="delete">
                                <ThumbDownIcon />
                              </IconButton>
                            </>
                          )}
                        </TableCell>
                        <TableCell
                          component="th"
                          scope="row"
                          key={"stock_update"}
                          align="center"
                        >
                          {row.stock ? (
                            <Button onClick={(e) => handleStockUpdate(row, false)}>Out of stock</Button>
                          ) : (<Button onClick={(e) => handleStockUpdate(row, true)}>Back in stock</Button>)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </InfiniteScroll>
          </Box>
        </CardContent>
      </Card>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
        style={{ borderRadius: "25px" }}
      >
        <Box sx={style}>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Product inspection
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2 }}>
            <b>Username : </b> {modalInformation?.user_details.username} <br />
            <b>User's total points : </b> {modalInformation?.user_details.points}{" "}
            <br />
          </Typography>
          <Image
            loader={() => modalInformation?.product_details.image_url}
            src={modalInformation?.product_details.image_url}
            alt="Product picture"
            width={400}
            height={400}
          />
        </Box>
      </Modal>
    </Container>
  );
}
