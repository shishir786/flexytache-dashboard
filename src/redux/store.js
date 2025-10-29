import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { baseApi } from "./Api/baseApi";
import userReducer from "./slices/userSlices";
import authReducer from "./slices/authSlice";
import resetPasswordReducer from "./slices/resetPasswordSlice";

const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    user: userReducer,
    auth: authReducer,
    resetPassword: resetPasswordReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
  devTools: true,
});

setupListeners(store.dispatch);

export default store;
