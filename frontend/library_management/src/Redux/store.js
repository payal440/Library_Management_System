import { configureStore} from "@reduxjs/toolkit";

import profileReducer from ".././Redux/slices/profileSlice";

export const store = configureStore({
    reducer: {
        profile: profileReducer,
    },
});