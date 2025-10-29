import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  resetToken: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setResetToken: (state, action) => {
      state.resetToken = action.payload;
    },
    clearResetToken: (state) => {
      state.resetToken = null;
    },
  },
});

export const { setResetToken, clearResetToken } = authSlice.actions;
export default authSlice.reducer;
