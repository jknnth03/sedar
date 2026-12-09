import { useEffect } from "react";
import { RouterProvider } from "react-router";
import router from "./config/router/router.jsx";
import { Provider } from "react-redux";
import { SnackbarProvider, enqueueSnackbar } from "notistack";
import { store } from "./app/store";
import { sedarApi } from "./features/api";
import { ymirApi } from "./features/api/masterlist/ymirApi";
import { onerdfApi } from "./features/api/masterlist/onerdfApi";
import { logout } from "./features/slice/authSlice";
import {
  SESSION_EXPIRED_EVENT,
  resetSessionExpiring,
} from "./app/sessionMiddleware";

// Logs the user out when the server rejects the saved login (401).
const SessionExpiredHandler = () => {
  useEffect(() => {
    const onExpired = () => {
      store.dispatch(logout());
      // Drop cached data so the next user never sees the previous one's.
      [sedarApi, ymirApi, onerdfApi].forEach((api) =>
        store.dispatch(api.util.resetApiState()),
      );
      enqueueSnackbar("Your session has expired. Please log in again.", {
        variant: "warning",
        preventDuplicate: true,
      });
      router.navigate("/login", { replace: true }).then(resetSessionExpiring);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);
  return null;
};

const Providers = () => {
  return (
    <Provider store={store}>
      <SnackbarProvider
        maxSnack={3}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <RouterProvider router={router} />
        <SessionExpiredHandler />
      </SnackbarProvider>
    </Provider>
  );
};

export default Providers;
