import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  resetToken: null,
  email: null,
};

const resetPasswordSlice = createSlice({
  name: "resetPassword",
  initialState,
  reducers: {
    setResetToken: (state, action) => {
      state.resetToken = action.payload;
    },
    clearResetToken: (state) => {
      state.resetToken = null;
    },
    setResetEmail: (state, action) => {
      state.email = action.payload;
    },
    clearResetEmail: (state) => {
      state.email = null;
    },
    clearResetData: (state) => {
      state.resetToken = null;
      state.email = null;
    },
  },
});

export const { setResetToken, clearResetToken, setResetEmail, clearResetEmail, clearResetData } = resetPasswordSlice.actions;
export default resetPasswordSlice.reducer;