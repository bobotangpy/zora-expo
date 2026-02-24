import { createSlice } from "@reduxjs/toolkit";
import API from "../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

const api = new API();

// Slice
const authSlice = createSlice({
  name: "auth",
  initialState: {
    isAuthenticated: false,
    userId: null,
    userName: null,
    userSign: null,
    msg: null,
  },
  reducers: {
    hydrateState: (state, action) => {
      // Hydrate state from AsyncStorage
      const { token, id, username, horoscope } = action.payload;
      state.isAuthenticated = Boolean(token);
      state.userId = id;
      state.userName = username;
      state.userSign = horoscope;
    },
    loginSuccess: (state, action) => {
      state.isAuthenticated = true;
      state.userId = action.payload.id;
      state.userName = action.payload.username;
      state.userSign = action.payload.horoscope;
      state.msg = null;
    },
    loginFailed: (state) => {
      state.isAuthenticated = false;
      state.msg = "Incorrect Email or Password";
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.userId = null;
      state.userName = null;
      state.userSign = null;
    },
  },
});

export default authSlice.reducer;

// Actions
const { hydrateState, loginSuccess, loginFailed, logout } = authSlice.actions;

// Thunks
export const hydrateAuthState = () => async (dispatch) => {
  try {
    const token = await AsyncStorage.getItem("user_token");
    const id = await AsyncStorage.getItem("user_id");
    const username = await AsyncStorage.getItem("username");
    const horoscope = await AsyncStorage.getItem("horoscope");

    dispatch(
      hydrateState({
        token,
        id,
        username,
        horoscope,
      }),
    );
  } catch (error) {
    console.error("Failed to hydrate auth state:", error);
  }
};

export const loginUser = (email, password) => async (dispatch) => {
  try {
    const res = await api.login(email, password);

    if (res === "Wrong Email or Password") {
      dispatch(loginFailed());
    } else if (res?.token) {
      await AsyncStorage.setItem("user_token", res.token);
      await AsyncStorage.setItem("user_id", res.id);
      await AsyncStorage.setItem("username", res.name);
      await AsyncStorage.setItem("email", email);
      await AsyncStorage.setItem("horoscope", res.horoscope);

      dispatch(loginSuccess(res));
    }
  } catch (error) {
    console.error("Login failed:", error.message);
  }
};

export const logoutUser = () => async (dispatch) => {
  try {
    await AsyncStorage.multiRemove([
      "user_token",
      "user_id",
      "username",
      "email",
      "horoscope",
      "cartItems",
    ]);

    dispatch(logout());
  } catch (error) {
    console.error("Logout failed:", error.message);
  }
};
