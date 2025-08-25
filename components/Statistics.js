import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useTheme } from "@mui/material/styles";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableFooter from "@mui/material/TableFooter";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import LastPageIcon from "@mui/icons-material/LastPage";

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
    Grid,
} from "@mui/material";
import axios from "axios";
import LeaderboardTable from "./LeaderboardTable";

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
                    <>{children}</>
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

export default function Statistics({ categoriesList, groups, leaderboard }) {
    const [uploaded, setUploaded] = useState(false);
    const [snackMessage, setSnackMessage] = useState();
    const [openSnackBar, setOpenSnackBar] = useState(false);
    const [fileType, setFileType] = useState("products");
    const [fileInformation, setFileInformation] = useState();
    const [value, setValue] = useState(0);
    const [year, setYear] = useState(2023);
    const [data, setData] = useState();
    const [month, setMonth] = useState("January");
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

    async function clearPoi() {
        const response = await axios.post("/api/files/delete", {
            collectionName: "poi",
        });
    }

    async function clearProducts() {
        const response = await axios.post("/api/files/delete", {
            collectionName: "products",
        });
    }

    async function clearPrices() {
        const response = await axios.post("/api/files/delete", {
            collectionName: "prices",
        });
    }

    useEffect(() => {
        const filteredGroups = groups.filter(
            (item) => parseInt(item._id.split("-")[0]) === year && parseInt(item._id.split("-")[1]) === monthsList[month]
        );

        const formattedGroups = filteredGroups.map((item) => ({
            "dayOfMonth": parseInt(item._id.split("-")[2]),
            "count": item.count
        }))

        const daysInCurrentMonth = daysPerMonth[monthsList[month]]
        const finalList = [];

        for (let day = 1; day <= daysInCurrentMonth; day++) {
            const existingObject = formattedGroups.find(obj => obj.dayOfMonth === day);
            if (existingObject) {
                finalList.push(existingObject);
            } else {
                finalList.push({ dayOfMonth: day, count: 0 });
            }
        }

        setData(finalList)

    }, [year, month]);

    async function fetchDiscoundStatistics() {
        const response = await axios.post("/api/admin/discount", {
            category,
            subcategory: subcategory == "All" ? undefined : subcategory,
        });
        console.log(response.data.data);
        if (response.data.data?.length > 0) {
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
            <TabPanel value={value} index={0}>
                <Box style={{ display: "flex", justifyContent: "center", flexDirection: "column" }}>
                    <Button onClick={clearPoi}>Clear poi data</Button>
                    <Button onClick={clearProducts}>Clear products data</Button>
                    <Button onClick={clearPrices}>Clear prices data</Button>
                </Box>
            </TabPanel>
            <TabPanel value={value} index={1}>
                <Box style={{ display: "flex", justifyContent: "center", flexDirection: "column" }}>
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
        </div>
    );
}
