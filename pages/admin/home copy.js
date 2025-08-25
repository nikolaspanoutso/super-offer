import {
  Snackbar,
  Alert,
  Select,
  Card,
  CardContent,
  Container,
  Box,
  Typography,
  Button,
  Slide,
  MenuItem,
  Tabs,
  Tab,
} from "@mui/material";
import { FileUploader } from "react-drag-drop-files";
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ComposedChart,
  LineChart,
  Line,
} from "recharts";
import fileCleanser from "../../src/lib/fileCleanser";
import LeaderboardTable from "../../components/LeaderboardTable";

const yearsList = [2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015];
const monthsList = {
  January: 1,
  February: 2,
  March: 3,
  April: 4,
  May: 5,
  June: 6,
  July: 7,
  August: 8,
  September: 9,
  October: 10,
  November: 11,
  December: 12,
};

const daysPerMonth = {
  1: 31,
  2: 28,
  3: 31,
  4: 30,
  5: 31,
  6: 30,
  7: 31,
  8: 31,
  9: 30,
  10: 31,
  11: 30,
  12: 31,
};

// export async function getServerSideProps() {
//   const databaseInformation = await axios.post(
//     "http://localhost:3000/api/admin/groupOffersByDate"
//   );
//   const categoriesList = await axios.post(
//     "http://localhost:3000/api/admin/getCategories"
//   );
//   const leaderboard = await axios.post(
//     "http://localhost:3000/api/admin/leaderboard"
//   );

//   return {
//     props: {
//       groups: databaseInformation.data.groups,
//       categoriesList: categoriesList.data,
//       leaderboard: leaderboard.data,
//     },
//   };
// }

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function home({ groups, categoriesList, leaderboard }) {
  const [uploaded, setUploaded] = useState(false);
  const [snackMessage, setSnackMessage] = useState();
  const [openSnackBar, setOpenSnackBar] = useState(false);
  const [fileType, setFileType] = useState("products");
  const [fileInformation, setFileInformation] = useState();
  const [value, setValue] = useState(0);
  const [year, setYear] = useState(2023);
  const [month, setMonth] = useState("January");
  const [data, setData] = useState();
  const [category, setCategory] = useState();
  const [subcategory, setSubcategory] = useState();
  const [discountData, setDiscountData] = useState();
  const [percentage, setPercentage] = useState();

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  const handleClose = (event, reason) => {
    setOpenSnackBar(false);
  };

  function handleUpload(e) {
    console.log("CALLED");
    setUploaded(false);
    setFileInformation(e);
    const reader = new FileReader();
    reader.readAsText(e);
    reader.onload = async () => {
      const fileData = reader.result;
      const fileJsonData = JSON.parse(fileData);
      const cleansedData = fileCleanser(fileJsonData, fileType);
      const response = await axios.post("/api/upload", {
        data: cleansedData,
        fileType,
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

  async function clearPoi() {
    const response = await axios.post("/api/admin/clearData", {
      collectionName: "poi",
    });
  }

  async function clearProducts() {
    const response = await axios.post("/api/admin/clearData", {
      collectionName: "products",
    });
  }

  async function clearPrices() {
    const response = await axios.post("/api/admin/clearData", {
      collectionName: "prices",
    });
  }

  useEffect(() => {
    let temp = groups.filter(
      (item) => item._id.year == year && item._id.month == monthsList[month]
    )[0]?.documents;
    temp = temp?.map((item) => ({
      id: item._id,
      dayOfMonth: item.dayOfMonth,
    }));
    if (temp != undefined) {
      const groupedData = temp.reduce((acc, curr) => {
        if (!acc[curr.dayOfMonth]) {
          acc[curr.dayOfMonth] = 1;
        } else {
          acc[curr.dayOfMonth]++;
        }
        return acc;
      }, {});
      // create array of objects with dayOfMonth as x and object count as y
      const chartData = Object.entries(groupedData).map(
        ([dayOfMonth, count]) => ({ dayOfMonth: parseInt(dayOfMonth), count })
      );

      //create an array with all the days of the month
      const days = Array.from(
        Array(daysPerMonth[monthsList[month]]),
        (_, i) => i + 1
      );

      // add the count property to all days with 0 if no data
      const daysWithData = days.map((day) => {
        return (
          chartData.find((d) => d.dayOfMonth === day) || {
            dayOfMonth: day,
            count: 0,
          }
        );
      });
      setData(daysWithData);
    } else {
      setData([]);
    }
  }, [year, month]);

  async function fetchDiscoundStatistics() {
    const response = await axios.post("/api/admin/discount", {
      category,
      subcategory: subcategory == "All" ? undefined : subcategory,
    });
    console.log(response.data.data);
    if (response.data.data.length > 0) {
      response.data.data.forEach(function (object) {
        let total = 0;
        let count = 0;
        object.prices.forEach(function (price) {
          total += price.price;
          count++;
        });
        let meanPrice = total / count;
        let percentage = ((meanPrice - object.price) / object.price) * 100;
        console.log(percentage + "%");
        setPercentage(`${(Math.floor(percentage * 100) / 100).toFixed(2)}$`)
      });
      setDiscountData(response.data);
    }
  }

  return (
    <div>
      <Container>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          label="Filter Category"
          fullWidth
          defaultValue={"products"}
          value={fileType}
          style={{ marginRight: "5%", marginTop: "5%" }}
          onChange={(e) => setFileType(e.target.value)}
        >
          {["products", "prices", "poi"].map((item, idx) => (
            <MenuItem value={item} key={idx}>
              {item}
            </MenuItem>
          ))}
        </Select>
        <Card>
          <CardContent>
            <Container style={{}}>
              <Box style={{ display: "flex", justifyContent: "center" }}>
                <Typography variant="h4">Upload your JSON</Typography>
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
                    style={{ color: "red" }}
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
                    <Alert onClose={handleClose} severity={snackMessage}>
                      {snackMessage}
                    </Alert>
                  </Snackbar>
                ) : null}
              </form>
            </Container>
          </CardContent>
        </Card>
        {fileInformation ? (
          <Box style={{ display: "flex", justifyContent: "center" }}>
            <Typography variant="h5">
              File name: {fileInformation?.name} <br />
              File size: {(fileInformation?.size / 1024).toFixed(2)} Kb
            </Typography>
          </Box>
        ) : null}
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Tabs
            value={value}
            onChange={handleChange}
            aria-label="basic tabs example"
            centered
          >
            <Tab label="Data Deletion" {...a11yProps(0)} />
            <Tab label="multitude of offers by day" {...a11yProps(1)} />
            <Tab label="Average offer discount" {...a11yProps(2)} />
            <Tab label="Leaderboard" {...a11yProps(3)} />
          </Tabs>
        </Box>
        <TabPanel value={value} index={0}>
          <Box style={{ display: "flex", justifyContent: "center" }}>
            <Button onClick={clearPoi}>Clear poi data</Button>
            <Button onClick={clearProducts}>Clear products data</Button>
            <Button onClick={clearPrices}>Clear prices data</Button>
          </Box>
        </TabPanel>
        <TabPanel value={value} index={1}>
          <Box style={{ display: "flex", justifyContent: "center" }}>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              label="Filter Category"
              fullWidth
              defaultValue={2023}
              value={year}
              style={{ marginRight: "5%", marginTop: "5%" }}
              onChange={(e) => setYear(e.target.value)}
            >
              {yearsList.map((item, idx) => (
                <MenuItem value={item} key={idx}>
                  {item}
                </MenuItem>
              ))}
            </Select>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              label="Filter Category"
              fullWidth
              defaultValue={"January"}
              value={month}
              style={{ marginRight: "5%", marginTop: "5%" }}
              onChange={(e) => setMonth(e.target.value)}
            >
              {Object.keys(monthsList).map((item, idx) => (
                <MenuItem value={item} key={idx}>
                  {item}
                </MenuItem>
              ))}
            </Select>
          </Box>
          <br />
          <br />
          <Box style={{ display: "flex", justifyContent: "center" }}>
            <LineChart width={600} height={300} data={data}>
              <XAxis dataKey="dayOfMonth" />
              <YAxis />
              <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
              <Line type="monotone" dataKey="count" stroke="#8884d8" />
              <Tooltip />
            </LineChart>
          </Box>
        </TabPanel>
        <TabPanel value={value} index={2}>
          <Box style={{ display: "flex", justifyContent: "center" }}>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              label="Filter Category"
              fullWidth
              defaultValue={"Τρόφιμα"}
              value={category}
              style={{ marginRight: "5%", marginTop: "5%" }}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categoriesList.categories.map((item, idx) => (
                <MenuItem value={item} key={idx}>
                  {item}
                </MenuItem>
              ))}
            </Select>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              label="Filter Category"
              fullWidth
              defaultValue={"All"}
              value={subcategory}
              style={{ marginRight: "5%", marginTop: "5%" }}
              onChange={(e) => setSubcategory(e.target.value)}
            >
              <MenuItem value={"All"} key={11}>
                {"All"}
              </MenuItem>
              {categoriesList.subcategories.map((item, idx) => (
                <MenuItem value={item} key={idx}>
                  {item}
                </MenuItem>
              ))}
            </Select>
          </Box>
          <br />
          <br />
          <Box style={{ display: "flex", justifyContent: "center" }}>
            <Button onClick={fetchDiscoundStatistics}>Fetch</Button>
          </Box>
          <Box style={{ display: "flex", justifyContent: "center" }}>
            {percentage ? (
              <>
              Average discound: {percentage}
              </>
            ) : <></>}
          </Box>
        </TabPanel>
        <TabPanel value={value} index={3}>
          <Box style={{ display: "flex", justifyContent: "center" }}>
            <LeaderboardTable data={leaderboard} />
          </Box>
        </TabPanel>
      </Container>
    </div>
  );
}
