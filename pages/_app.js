/* eslint-disable */
import * as React from "react";
import PropTypes from "prop-types";
import Head from "next/head";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { CacheProvider } from "@emotion/react";
import theme from "../src/theme";
import createEmotionCache from "../src/createEmotionCache";
import Header from "../components/Header";
import AppFooter from "../components/footer";
import { createContext, useState, useEffect } from "react";
import "../global.css";
import Cookies from "js-cookie";
const clientSideEmotionCache = createEmotionCache();
export const authContext = createContext();
export default function MyApp(props) {
  const cookieValues = Cookies.get("userSession")?.split(",");
  const [userState, setUserState] = useState(cookieValues?.[0]);

  const { Component, emotionCache = clientSideEmotionCache, pageProps } = props;

  return (
    <CacheProvider value={emotionCache}>
      <Head>
        <title>Offer Finder</title>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
      </Head>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <authContext.Provider value={userState ?? null}>
          <Header
            user={userState}
            changeUserState={setUserState}
            isAdmin={cookieValues?.[1]}
          />
          <div style={{
            minHeight: "91.2vh",
            margin: 0,
            padding: 0,
            backgroundImage: `url(/admin.jpg)`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            backgroundSize: 'cover'
          }}>
            <Component {...pageProps} />
          </div>
          <AppFooter />
        </authContext.Provider>
      </ThemeProvider>
    </CacheProvider>
  );
}
MyApp.propTypes = {
  Component: PropTypes.elementType.isRequired,
  emotionCache: PropTypes.object,
  pageProps: PropTypes.object.isRequired,
};
