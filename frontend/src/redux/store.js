
import { configureStore } from "@reduxjs/toolkit";

import applicationReducer from "./applicationSlice";
import authReducer from "./authSlice";
import notificationReducer from "./notificationSlice";

export const store = configureStore({
  reducer: {
    applications: applicationReducer,
    auth: authReducer,
    notifications: notificationReducer
  }
});
