import {createSlice, createAsyncThunk} from "@reduxjs/toolkit";
import authService from "../../service/AuthService";

export const loadProfile = createAsyncThunk(
  'profile/loadProfile',
  async () => {
    const response = await authService.getProfile();
    return response.data;
  }
);

const profileSlice = createSlice({
  name: "profile",
  initialState: {
    user: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(loadProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});
export default profileSlice.reducer;