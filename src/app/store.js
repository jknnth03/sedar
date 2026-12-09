import { configureStore } from "@reduxjs/toolkit";
import { sedarApi } from "../features/api";
import { ymirApi } from "../features/api/masterlist/ymirApi";
import { onerdfApi } from "../features/api/masterlist/onerdfApi";
import authSlice from "../features/slice/authSlice";
import { sessionMiddleware } from "./sessionMiddleware";
import modalSlice from "../features/slice/modalSlice";
import formSlice from "../features/slice/formSlice";

export const store = configureStore({
  reducer: {
    auth: authSlice,
    modal: modalSlice,
    form: formSlice,
    [sedarApi.reducerPath]: sedarApi.reducer,
    [ymirApi.reducerPath]: ymirApi.reducer,
    [onerdfApi.reducerPath]: onerdfApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }).concat(
      sedarApi.middleware,
      ymirApi.middleware,
      onerdfApi.middleware,
      sessionMiddleware,
    ),
  devTools: import.meta.env.DEV,
});
