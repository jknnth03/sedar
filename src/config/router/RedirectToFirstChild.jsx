import { Navigate } from "react-router";

// Used as the index route of pages that only hold sub-pages (MDA, DA,
// Evaluation, ...). Opening the parent address directly would otherwise show
// a blank page, so send the user to the first sub-page their role allows.
const RedirectToFirstChild = ({ childRoutes }) => {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const allowed = user?.role?.access_permissions || [];
  const target =
    childRoutes.find((c) => allowed.includes(c.handle?.permission)) ||
    childRoutes[0];
  return <Navigate to={target.path} replace />;
};

export default RedirectToFirstChild;
