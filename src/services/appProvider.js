import React, { createContext, useState, useEffect } from "react";
import { calculateHoroscope } from "../utilities/utils";
import moment from "moment";
import Loading from "../components/loading";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [monthSign, setMonthSign] = useState(null);
  const [username, setUsername] = useState(null);
  const [userSign, setUserSign] = useState(null);
  const [userId, setUserId] = useState(null);
  const [bg, setBg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fullWidth, setFullWidth] = useState(true);
  const [loggedOut, setLoggedOut] = useState(true);

  const fetchUserSign = async () => {
    try {
      const horoscope = await AsyncStorage.getItem("horoscope");
      setUserSign(horoscope);
    } catch (error) {
      console.error("Error fetching horoscope:", error);
    }
  };

  useEffect(() => {
    fetchUserSign();

    const date = moment();
    const month = date.month() + 1; // moment months are 0-indexed
    const day = date.date();
    const sign = calculateHoroscope(month, day);
    setMonthSign(sign);
    console.log("This month is =>", sign);

    const handleResize = () => {
      setFullWidth(window.innerWidth > 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    console.log({ loading });
  }, [loading]);

  useEffect(() => {
    console.log({ userSign, loggedOut });

    setBg(
      userSign && !loggedOut
        ? {
            margin: 0,
            background: `linear-gradient(rgba(255,255,255,.1), rgba(255,255,255,.1)), url('/assets/images/backgound/${userSign}_bg.png') center left fixed`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            paddingBottom: "50px",
          }
        : {
            margin: 0,
            background:
              'linear-gradient(rgba(255,255,255,.1), rgba(255,255,255,.1)), url("/assets/images/landing/landing_bg.jpg") no-repeat center',
            backgroundSize: "cover",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
          },
    );
  }, [userSign, loggedOut]);

  const values = {
    monthSign,
    username,
    userSign,
    userId,
    bg,
    loading,
    fullWidth,
    loggedOut,
    setUsername,
    setUserSign,
    setUserId,
    setLoading,
    setFullWidth,
    setLoggedOut,
  };

  return (
    <AppContext.Provider value={values}>
      {loading && <Loading />}
      {children}
    </AppContext.Provider>
  );
};
