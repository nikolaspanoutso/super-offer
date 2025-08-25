import {
  Card,
  CardContent,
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
  TextField,
  Link,
  Typography
} from "@mui/material";
import React, { useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import Cookies from "js-cookie";
import Tree from "../../components/Tree";

export async function getServerSideProps(context) {
  const { shopId } = context.params;

  let products;
  console.log(shopId);
  try {
    products = await axios.post("http://localhost:3000/api/products/get");
  } catch (err) {
    console.log(err);
  }
  return {
    props: {
      products: products.data.products,
      shopId: shopId,
    },
  };
}

export default function AddOffer({ products, shopId }) {


  console.log(products)

  const [searchValue, setSearchValue] = useState();
  const [results, setResults] = useState();
  const [product, setProduct] = useState(
    "Neomat Υγρό Απορρυπαντικό Ρούχων Τριαντάφυλλο 62μεζ"
  );
  const [price, setPrice] = useState();
  const [priceError, setPriceError] = useState(false);
  const [error, setError] = useState();

  async function handleSearch() {
    const success = await axios.post("/api/products/search", { searchValue });
    setResults(success.data.results);
  }

  function handleClick(product) {
    setProduct(product);
  }

  function handleSelectProduct(e) {
    setProduct(e.name);
  }

  async function postOffer() {
    const user_id = Cookies.get("userSession").split(",")[2];
    let result;
    if (price.trim() !== "") {


      try {
        result = await axios.post("/api/offers/post", {
          user_id,
          shop_id: shopId,
          product_name: product,
          price,

        });
        console.log(result);
        if (result.status === 200) {
          setError();
          console.log("good post");
        }
      } catch (err) {
        console.log(err);
        setError("Offer already exists");
      }
    }
  }

  function handlePriceChange(price) {
    console.log("this is the new price", price);
    setPrice(price);
    if (!price.match(/^[-+]?[0-9]*\.?[0-9]+$/g) && price.length !== 0) {
      setPriceError(true);
      console.log("found error in price");
    } else {
      console.log("no error in price");
      setPriceError(false);
    }
  }

  return (
    <Container>
      <Box
        display="flex"
        flexDirection="row"
        textAlign="center"
        justifyContent="space-between"
      >
        <Box
          display="flex"
          flexDirection="column"
          textAlign="top"
          justifyContent="top"
        >
          <h3>Search Products</h3>
          <TextField
            id="outlined-basic"
            value={searchValue}
            label="Search"
            variant="outlined"
            style={{ marginBottom: "1%", width: "416px" }}
            onChange={(e) => setSearchValue(e.target.value)}
          />
          <br />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            onClick={handleSearch}
          >
            search
          </Button>
          <Box
            style={{
              display: "flex",
              "justify-content": "center",
              "align-items": "center",
              "flex-direction": "column",
            }}
          >
            {results != null ? (
              <InfiniteScroll
                height="500px"
                dataLength={results.length}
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
                        <TableCell>Name</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {results.map((row, idx) => (
                        <TableRow
                          key={idx}
                          sx={{
                            "&:last-child td, &:last-child th": { border: 0 },
                          }}
                        >
                          <TableCell component="th" scope="row">
                            <Link
                              onClick={() => handleClick(row.name)}
                              tabIndex={0}
                              component="button"
                            >
                              {row.name}
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </InfiniteScroll>
            ) : null}
          </Box>
        </Box>
        <Tree list={products} onClickLeaf={handleSelectProduct} />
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
            <h3>Submit new offer</h3>
            <TextField
              id="outlined-basic"
              InputLabelProps={{ shrink: true }}
              value={product}
              label="Selected products"
              variant="outlined"
              disabled={true}
              style={{ marginBottom: "1%", width: "416px" }}
            />
            <TextField
              error={!!priceError}
              helperText={
                priceError ? <>The field must contain only numbers.</> : ""
              }
              id="outlined-basic"
              InputLabelProps={{ shrink: true }}
              label="Price"
              variant="outlined"
              onChange={(e) => handlePriceChange(e.target.value?.trim())}
              style={{ marginBottom: "1%", width: "416px" }}
            />
            <Button
              onClick={postOffer}
              variant="contained"
              disabled={!(product && price)}
            >
              Submit Offer
            </Button>
            {error && (
              <Typography
                component="h1"
                variant="subtitle1"
                style={{ textAlign: "center", color: "red" }}
              >
                {error}
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}
