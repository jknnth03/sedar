import PropTypes from "prop-types";
import { Alert, Box, Typography } from "@mui/material";
import dayjs from "dayjs";
import { useGetHomeCountsQuery } from "../../features/api/usermanagement/dashboardApi";
import DashboardCard, { EmptyText, SectionTitle } from "./DashboardCard";
import { AgeChart, BarList, RingChart, TrendChart } from "./DashboardCharts";
import { CompanySkeleton } from "./DashboardSkeletons";
import {
  BLUE,
  BORDER,
  CARD_GRID,
  MUTED,
  NAVY,
  ORANGE,
  OTHERS_COLOR,
  OVERDUE,
  TEAM_COLORS,
  TILE_GRID,
} from "./dashboardStyles";

const GENDER_COLORS = { MALE: BLUE, FEMALE: ORANGE };
const MRF_STATUS_ORDER = ["PENDING", "FOR RECEIVING", "RECEIVED"];

const toLabel = (text) =>
  text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

const getTeamRows = (teams) => {
  const entries = Object.entries(teams);
  const rows = entries
    .slice(0, TEAM_COLORS.length)
    .map(([name, count], index) => [name, count, TEAM_COLORS[index]]);
  const others = entries
    .slice(TEAM_COLORS.length)
    .reduce((total, [, count]) => total + count, 0);
  return others > 0 ? [...rows, ["Others", others, OTHERS_COLOR]] : rows;
};

const getMrfRows = (statuses) => {
  const getOrder = (status) => {
    const index = MRF_STATUS_ORDER.indexOf(status);
    return index === -1 ? MRF_STATUS_ORDER.length : index;
  };
  return Object.entries(statuses)
    .sort(([a], [b]) => getOrder(a) - getOrder(b))
    .map(([status, count]) => [
      status === "PENDING" ? "For approval" : toLabel(status),
      count,
    ]);
};

const StatTile = ({ label, value, context }) => (
  <Box
    sx={{
      px: 2,
      py: 1.5,
      backgroundColor: "var(--bg-paper)",
      border: BORDER,
      borderRadius: "8px",
    }}>
    <Typography sx={{ fontSize: "0.8125rem", color: MUTED }}>{label}</Typography>
    <Typography
      sx={{ fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.2, color: "var(--accent-on-bg)" }}>
      {value.toLocaleString()}
    </Typography>
    <Typography sx={{ fontSize: "0.75rem", color: MUTED }}>{context}</Typography>
  </Box>
);

const EndingSoonRow = ({ employee }) => {
  const daysLeft = dayjs(employee.end_date).diff(dayjs().startOf("day"), "day");
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        gap: 1,
        px: 2,
        py: 1,
        fontSize: "0.8125rem",
        borderBottom: "1px solid #f1f2f5",
      }}>
      <Box sx={{ minWidth: 0 }}>
        {employee.full_name}
        <Typography sx={{ fontSize: "0.75rem", color: MUTED }}>
          {toLabel(employee.employment_type ?? "")}
        </Typography>
      </Box>
      <Box sx={{ flex: "none", textAlign: "right" }}>
        {dayjs(employee.end_date).format("MMM D, YYYY")}
        <Typography
          sx={{ fontSize: "0.75rem", color: daysLeft <= 30 ? OVERDUE : MUTED }}>
          {daysLeft === 0
            ? "Today"
            : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`}
        </Typography>
      </Box>
    </Box>
  );
};

const CompanyNumbers = ({ result }) => {
  const { main_counts, breakdowns, trend, upcoming_events } = result;
  const lastMonth = trend[trend.length - 2];
  const change =
    main_counts.new_hires_this_month - main_counts.separations_this_month;

  return (
    <>
      <Box sx={{ ...TILE_GRID, mb: 1.5 }}>
        <StatTile
          label="Active employees"
          value={main_counts.total_active_employees}
          context={
            change === 0
              ? "No change this month"
              : `${change > 0 ? "+" : ""}${change} this month`
          }
        />
        <StatTile
          label="New hires this month"
          value={main_counts.new_hires_this_month}
          context={`${lastMonth.hires} last month`}
        />
        <StatTile
          label="Separations this month"
          value={main_counts.separations_this_month}
          context={`${lastMonth.separations} last month`}
        />
        <StatTile
          label="On probation"
          value={main_counts.on_probation}
          context={`${main_counts.probation_ending_soon} end within 60 days`}
        />
      </Box>

      <Box sx={CARD_GRID}>
        <DashboardCard title="Hires and separations, last 12 months">
          <TrendChart trend={trend} />
        </DashboardCard>
        <DashboardCard title="Ending in the next 60 days">
          {upcoming_events.ending_soon.length === 0 && (
            <EmptyText>No one in the next 60 days</EmptyText>
          )}
          {upcoming_events.ending_soon.map((employee) => (
            <EndingSoonRow key={employee.id} employee={employee} />
          ))}
        </DashboardCard>
        <DashboardCard title="Employee Count per Team">
          <RingChart rows={getTeamRows(breakdowns.by_team)} />
        </DashboardCard>
        <DashboardCard title="Employee Gender Group">
          <RingChart
            rows={Object.entries(breakdowns.by_gender).map(
              ([gender, count]) => [
                toLabel(gender),
                count,
                GENDER_COLORS[gender.toUpperCase()] ?? OTHERS_COLOR,
              ],
            )}
          />
        </DashboardCard>
        <DashboardCard title="Employee Age Group">
          <AgeChart groups={breakdowns.by_age_group} />
        </DashboardCard>
        <DashboardCard title="Employees by department">
          <BarList
            rows={Object.entries(breakdowns.by_department)}
            emptyText="No employees yet"
          />
        </DashboardCard>
        <DashboardCard title="Manpower Forms this year">
          <BarList
            rows={getMrfRows(breakdowns.manpower_forms)}
            emptyText="No Manpower Forms this year"
          />
        </DashboardCard>
        <DashboardCard title="Employment type">
          <BarList
            rows={Object.entries(breakdowns.by_employment_type).map(
              ([type, count]) => [toLabel(type), count],
            )}
            emptyText="No employees yet"
          />
        </DashboardCard>
      </Box>
    </>
  );
};

const CompanyAtAGlance = () => {
  const { data, isLoading, isError } = useGetHomeCountsQuery();

  return (
    <Box component="section" sx={{ mt: 3 }}>
      <SectionTitle>Company at a glance</SectionTitle>
      {isLoading && <CompanySkeleton />}
      {isError && (
        <Alert severity="error">Could not load the company numbers.</Alert>
      )}
      {!isError && data?.result && <CompanyNumbers result={data.result} />}
    </Box>
  );
};

StatTile.propTypes = {
  label: PropTypes.string,
  value: PropTypes.number,
  context: PropTypes.string,
};
EndingSoonRow.propTypes = { employee: PropTypes.object };
CompanyNumbers.propTypes = { result: PropTypes.object };

export default CompanyAtAGlance;
