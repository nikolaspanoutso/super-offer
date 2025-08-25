import {
  Snackbar,
  Alert,
  Select,
  Card,
  CardContent,
  Container,
  Box,
  Typography,
  Slide,
  MenuItem,
  Grid,
} from "@mui/material";
import { FileUploader } from "react-drag-drop-files";
import React, { useState } from "react";
import axios from "axios";
import fileCleanser from "../../src/lib/fileCleanser";
import Statistics from "../../components/Statistics";


export async function getServerSideProps() {
  const databaseInformation = await axios.post(
    "http://localhost:3000/api/admin/groupOffersByDate"
  );
  const categoriesList = await axios.post(
    "http://localhost:3000/api/admin/getCategories"
  );
  const leaderboard = await axios.post(
    "http://localhost:3000/api/admin/leaderboard"
  );

  return {
    props: {
      groups: databaseInformation.data.groups,
      categoriesList: categoriesList.data,
      leaderboard: leaderboard.data,
    },
  };
}

export default function home({ leaderboard, groups, categoriesList }) {
  const [uploaded, setUploaded] = useState(false);
  const [snackMessage, setSnackMessage] = useState();
  const [openSnackBar, setOpenSnackBar] = useState(false);
  const [fileType, setFileType] = useState("products");
  const [fileInformation, setFileInformation] = useState();

  const handleClose = (event, reason) => {
    setOpenSnackBar(false);
  };

  function handleUpload(e) {
    setUploaded(false);
    setFileInformation(e);
    const reader = new FileReader();
    reader.readAsText(e);
    reader.onload = async () => {
      const fileData = reader.result;
      const fileJsonData = JSON.parse(fileData);
      const cleansedData = fileCleanser(fileJsonData, fileType);
      const response = await axios.post(`/api/files/upload/${fileType}`, {
        data: cleansedData,
      });
      if (response.status == 200) {
        setOpenSnackBar(true);
        setSnackMessage("success");
      } else if (response.status == 500) {
        setOpenSnackBar(true);
        setSnackMessage("error");
      }
      setUploaded(true);
    };
  }

  return (
    <Grid container spacing={2}>
      <Grid item xs={4} style={{ marginLeft: "20px" }}>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          label="Filter Category"
          fullWidth
          defaultValue={"products"}
          value={fileType}
          style={{ marginRight: "5%", marginTop: "5%", color: "#6B8F8D" }}
          onChange={(e) => setFileType(e.target.value)}
        >
          {["products", "prices", "poi"].map((item, idx) => (
            <MenuItem value={item} key={idx}>
              {item}
            </MenuItem>
          ))}
        </Select>
        <Card style={{ backgroundColor: "transparent", boxShadow: "0 4px 8px 0 rgba(0, 0, 0, 0.2)", borderRadius: "10px" }}>
          <CardContent>
            <Container style={{}}>
              <Box style={{ display: "flex", justifyContent: "center" }}>
                <Typography variant="h4" style={{ textTransform: "uppercase", fontWeight: "bold" }}>Upload {fileType}</Typography>
              </Box>
              <br />
              <br />
              <br />
              <form>
                <Box style={{ display: "flex", justifyContent: "center" }}>
                  <FileUploader
                    onDrop={handleUpload}
                    onSelect={handleUpload}
                    name="user"
                    style={{ color: "#6B8F8D", fontSize: "24px" }}
                  />
                </Box>
                <br />
                {uploaded ? (
                  <Snackbar
                    severity={snackMessage}
                    TransitionComponent={Slide}
                    anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                    open={openSnackBar}
                    autoHideDuration={6000}
                    onClose={handleClose}
                  >
                    <Alert onClose={handleClose} severity={snackMessage} style={{ backgroundColor: "#6B8F8D" }}>
                      <Typography variant="h6" style={{ fontWeight: "bold" }}>{snackMessage}</Typography>
                    </Alert>
                  </Snackbar>
                ) : null}
              </form>
            </Container>
          </CardContent>
        </Card>
        {fileInformation ? (
          <Box style={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
            <Typography variant="h5" style={{ fontStyle: "italic", color: "#6B8F8D", fontWeight: "bold" }}>
              File name: {fileInformation?.name} <br />
              File size: {(fileInformation?.size / 1024).toFixed(2)} Kb
            </Typography>
          </Box>
        ) : null}
      </Grid>
      <Grid item sx={7}>
        <Statistics categoriesList={categoriesList} groups={groups} leaderboard={leaderboard} />
      </Grid>
    </Grid>
  );
}
