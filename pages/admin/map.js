/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable react/jsx-props-no-spreading */
import React, { useState, useEffect } from "react";
import ReactMapGL, { Source, Layer, Marker, Popup } from "react-map-gl";
import Image from "next/image";
import {
  Card,
  CardContent,
  Box,
  Button,
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableBody,
  Paper,
  CardHeader,
  TextField,
  IconButton,
  CardMedia,
  Container,
  CardActions,
  Select,
  MenuItem,
} from "@mui/material";
import axios from "axios";
import DeleteIcon from "@mui/icons-material/Delete";
import InfiniteScroll from "react-infinite-scroll-component";
import { useRouter } from "next/router";

import SearchIcon from "@mui/icons-material/Search";

const distance = require("gps-distance");

const mapBoxToken =
  "pk.eyJ1IjoicmF2ZW45OXAiLCJhIjoiY2tzdDAwOHBwMHU0aTMxcG5wdWZ0OW9mMSJ9.Pnc_9xkS8B72aotWuUEoiQ";

const layerStyle = {
  id: "point",
  type: "circle",
  paint: {
    "circle-radius": 10,
    "circle-color": "#007cbf",
  },
};

const settings = {
  dragPan: true,
  dragRotate: false,
  scrollZoom: false,
  touchZoom: false,
  touchRotate: false,
  keyboard: false,
  doubleClickZoom: false,
};

const myLocation = {
  lat: 38.2322376,
  long: 21.7257294,
};


function getMarkerColor(offer_counter) {
  if (offer_counter == 0) return "/no_offer.png";
  else return "/offer.png";
}

export default function Map() {

  const router = useRouter();

  const [viewport, setViewport] = React.useState({
    longitude: 21.734931124724916,
    latitude: 38.24888468822033,
    zoom: 13,
  });
  const [popupInfo, setPopupInfo] = useState(null);
  const [searchValue, setSearchValue] = useState("βασ");
  const [mapData, setMapData] = useState(null);
  const [initialMapData, setInitialMapData] = useState();// undefined
  const [filterCategory, setFilterCategory] = useState("Όλες");

  async function handleSearch() {
    const success = await axios.post("/api/searchPoi", { searchValue });
    let markerCoordinateFormat = [];
    success.data.results.map((item) =>
      markerCoordinateFormat.push({
        ...item,
        markerColor: getMarkerColor(item.offers.length),
        close:
          distance(item.lat, item.long, myLocation.lat, myLocation.long) *
          1000 <=
          50,
      })
    );
    console.log(markerCoordinateFormat);
    setMapData(markerCoordinateFormat);
    setInitialMapData(markerCoordinateFormat);
  }


  function filterMapData(category) {
    setFilterCategory(category);
    if (category != "Όλες") {
      const filtered = initialMapData.filter(
        (point) =>
          point.offers.filter((offer) => offer.category == category).length > 0
      );
      setMapData(filtered);
    } else {
      setMapData(initialMapData);
    }
  }

  async function handleDeleteOffer(data, idx) {
    console.log(data._id)
    console.log(idx)
    const newOffers = popupInfo.offers.filter((_, i) => i !== idx)
    console.log(popupInfo.offers)
    setPopupInfo({ ...popupInfo, offers: newOffers })
    const success = await axios.post("/api/offers/delete", { offerId: data._id });
  }

  return (
    <Container style={{ "minHeight": "91vh" }}>
      <Box
        style={{
          display: "flex",
          "justify-content": "center",
          "align-items": "center",
          "flex-direction": "column",
        }}
      >
        <ReactMapGL
          {...viewport}
          {...settings}
          width='100vw'
          height='91vh'
          onViewportChange={setViewport}
          mapboxApiAccessToken={mapBoxToken}
        >
          <TextField
            id="outlined-basic"
            value={searchValue}
            label="Search"
            variant="outlined"
            style={{ marginBottom: "1%", marginTop: "40px", marginLeft: "40px" }}
            onChange={(e) => setSearchValue(e.target.value)}
            InputProps={{
              endAdornment: (
                <IconButton
                  aria-label="search"
                  onClick={handleSearch}
                >
                  <SearchIcon color="primary" />
                </IconButton>
              ),
            }}
          />
          {mapData !== null && (
            <InfiniteScroll
              height="500px"
              dataLength={mapData.length}
              style={{ marginRight: "5%" }}
            >
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                label="Filter Category"
                value={filterCategory}
                style={{ marginLeft: "40px", marginTop: "40px" }}
                onChange={(e) => filterMapData(e.target.value)}
              >
                <MenuItem value={"Όλες"}>Όλες</MenuItem>
                <MenuItem value={"Καθαριότητα"}>Καθαριότητα</MenuItem>
                <MenuItem value={"Ποτά - Αναψυκτικά"}>
                  Ποτά - Αναψυκτικά
                </MenuItem>
                <MenuItem value={"Προσωπική φροντίδα"}>
                  Προσωπική φροντίδα
                </MenuItem>
                <MenuItem value={"Τρόφιμα"}>Τρόφιμα</MenuItem>
              </Select>
              <TableContainer style={{ backgroundColor: "white", maxWidth: 350, marginLeft: "40px", zInder: 2 }}>
                <Table
                  style={{ maxWidth: 250, zInder: 3 }}
                  aria-label="simple table"
                  stickyHeader
                >
                  <TableHead>
                    <TableRow key="header">
                      <TableCell>Name</TableCell>
                      <TableCell align="right">Offers</TableCell>
                      <TableCell align="right">Proximity</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody style={{ maxWidth: 250, zInder: 3 }}>
                    {mapData.map((row, idx) => (
                      <TableRow
                        key={idx}
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                        }}
                      >
                        <TableCell component="th" scope="row">
                          {row.name}
                        </TableCell>
                        <TableCell align="center">
                          {row.offers.length}
                        </TableCell>
                        <TableCell align="center">
                          {row.close ? "Close" : "Far"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </InfiniteScroll>)}
          <Source id="my-data" type="geojson">
            <Layer {...layerStyle} />
          </Source>
          <Marker
            latitude={myLocation.lat}
            longitude={myLocation.long}
            offsetLeft={-14}
            offsetTop={-30}
            onClick={() =>
              setPopupInfo({
                lat: myLocation.lat,
                long: myLocation.long,
                name: "Me",
              })
            }
          >
            <Image
              src="/me.png"
              height={40}
              width={40}
              alt="Picture of the author"
            />
          </Marker>
          {mapData?.map((item, idx) => (
            <Marker
              key={idx}
              latitude={item.lat}
              longitude={item.long}
              offsetLeft={-14}
              offsetTop={-30}
              onClick={() => setPopupInfo(item)}
            >
              <Image
                src={item.markerColor}
                height={40}
                width={40}
                alt="Picture of the author"
              />
            </Marker>
          ))}
          {popupInfo && (
            <Popup
              tipSize={80}
              anchor="top"
              longitude={popupInfo.long}
              latitude={popupInfo.lat}
              closeOnClick={false}
              onClose={() => {
                setPopupInfo();
              }}
            >
              <Card
                sx={{
                  maxWidth: 500,
                  maxHeight: 500,
                  overflow: "auto",
                }}
                elevation={0}
              >
                <CardHeader
                  titleTypographyProps={{ variant: "body1" }}
                  title={popupInfo.name}
                  subheader={`Close: ${popupInfo.close}`}
                />
                <CardMedia
                  component="img"
                  height="75"
                  image={`/${popupInfo.shop}.jpg`}
                  alt="test image"
                />
                <CardContent>
                  {popupInfo.offers.length > 0 && (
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
                              "action",
                            ].map((title, idx) => (
                              <TableCell align="right" key={idx}>
                                {title}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {popupInfo.offers.map((row, idx) => (
                            <TableRow
                              key={idx}
                              sx={{
                                "&:last-child td, &:last-child th": {
                                  border: 0,
                                },
                              }}
                            >
                              <TableCell
                                component="th"
                                scope="row"
                                key={idx}
                              >
                                {row.product.name}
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
                                >
                                  {row[attr]}
                                </TableCell>
                              ))}
                              <TableCell
                                component="th"
                                scope="row"
                                key={idx}
                              >
                                {row.stock ? "In stock" : "Out of stock"}
                              </TableCell>
                              <TableCell
                                component="th"
                                scope="row"
                                key={idx}
                              >
                                <IconButton
                                  aria-label="delete"
                                  onClick={() => handleDeleteOffer(row, idx)}
                                >
                                  <DeleteIcon color="primary" />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </CardContent>
                <CardActions>
                  {popupInfo.close && (
                    <Box
                      style={{
                        display: "flex",
                        "justify-content": "space-between",
                        "align-items": "center",
                        "flex-direction": "row",
                      }}
                    >
                      <Button
                        onClick={() => {
                          router.push(`/rate_offer/${popupInfo._id}`)
                        }}
                      >
                        Αξιολόγηση
                      </Button>
                      <Button
                        onClick={() => {
                          router.push(`/add_offer/${popupInfo._id}`)
                        }}
                      >
                        Προσθήκη προσφοράς
                      </Button>
                    </Box>
                  )}
                </CardActions>
              </Card>
            </Popup>
          )}
        </ReactMapGL>
      </Box>
    </Container>
  );
}
