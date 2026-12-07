import { Box } from "@mui/material";
import CompanyAtAGlance from "./CompanyAtAGlance";
import NeedsYourAction from "./NeedsYourAction";

// The roles the backend allows on dashboard/home-counts.
const COMPANY_ROLES = [
  "Admin",
  "HR - Head",
  "HR - Supervisor",
  "HR - Associate",
  "HR - RRM",
  "HR - OD",
];

const Dashboard = () => {
  const role = JSON.parse(localStorage.getItem("user"))?.role;

  return (
    <Box
      sx={{
        height: "100%",
        overflowY: "auto",
        p: 2,
        fontFamily: "Roboto, Helvetica, Arial, sans-serif",
      }}>
      <NeedsYourAction permissions={role?.access_permissions ?? []} />
      {COMPANY_ROLES.includes(role?.name) && <CompanyAtAGlance />}
    </Box>
  );
};

export default Dashboard;
