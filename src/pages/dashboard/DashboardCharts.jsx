import PropTypes from "prop-types";
import { Box, Tooltip, Typography } from "@mui/material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import dayjs from "dayjs";
import { EmptyText } from "./DashboardCard";
import { BLUE, MUTED, ORANGE } from "./dashboardStyles";

const Swatch = ({ color }) => (
  <Box
    component="span"
    sx={{
      flex: "none",
      width: 10,
      height: 10,
      borderRadius: "2px",
      backgroundColor: color,
    }}
  />
);

const Legend = ({ labels }) => (
  <Box sx={{ display: "flex", gap: 2, px: 2, pt: 1.25 }}>
    {labels.map((label, index) => (
      <Box
        key={label}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          fontSize: "0.8125rem",
          color: MUTED,
        }}>
        <Swatch color={index === 0 ? BLUE : ORANGE} />
        {label}
      </Box>
    ))}
  </Box>
);

export const TrendChart = ({ trend }) => {
  const bar = { radius: [4, 4, 0, 0], maxBarSize: 14 };
  return (
    <>
      <Legend labels={["Hires", "Separations"]} />
      <Box sx={{ p: 1 }}>
        <ResponsiveContainer width="100%" height={210}>
          <BarChart
            data={trend}
            barGap={2}
            margin={{ top: 8, right: 8, bottom: 0, left: -28 }}>
            <CartesianGrid vertical={false} stroke="var(--border-color)" />
            <XAxis
              dataKey="month"
              tickFormatter={(month) => dayjs(`${month}-01`).format("MMM")}
              tickLine={false}
              fontSize={11}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              fontSize={11}
            />
            <ChartTooltip
              cursor={{ fill: "var(--bg-subtle)" }}
              labelFormatter={(month) =>
                dayjs(`${month}-01`).format("MMMM YYYY")
              }
            />
            <Bar dataKey="hires" name="Hires" fill={BLUE} {...bar} />
            <Bar
              dataKey="separations"
              name="Separations"
              fill={ORANGE}
              {...bar}
            />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </>
  );
};

// rows: [label, count, color]
export const RingChart = ({ rows }) => {
  const total = rows.reduce((sum, [, count]) => sum + count, 0);
  if (total === 0) return <EmptyText>No employees yet</EmptyText>;

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        p: 2,
      }}>
      <Box sx={{ position: "relative", width: 170, height: 170 }}>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}>
          <Typography
            sx={{
              fontSize: "1.5625rem",
              fontWeight: 700,
              lineHeight: 1.1,
              color: "var(--accent-on-bg)",
            }}>
            {total.toLocaleString()}
          </Typography>
          <Typography sx={{ fontSize: "0.6875rem", color: MUTED }}>
            employees
          </Typography>
        </Box>
        <PieChart width={170} height={170}>
          <Pie
            data={rows.map(([name, value]) => ({ name, value }))}
            dataKey="value"
            innerRadius={52}
            outerRadius={82}
            startAngle={90}
            endAngle={-270}
            stroke={rows.length > 1 ? "var(--bg-paper)" : "none"}
            strokeWidth={2}>
            {rows.map(([label, , color]) => (
              <Cell key={label} fill={color} />
            ))}
          </Pie>
          <ChartTooltip />
        </PieChart>
      </Box>
      <Box sx={{ flex: "1 1 170px", display: "grid", gap: 1 }}>
        {rows.map(([label, count, color]) => (
          <Box
            key={label}
            sx={{
              display: "grid",
              gridTemplateColumns: "10px minmax(0, 1fr) auto 36px",
              alignItems: "center",
              gap: 1,
              fontSize: "0.7813rem",
            }}>
            <Swatch color={color} />
            <span>{label}</span>
            <b>{count.toLocaleString()}</b>
            <Box component="span" sx={{ textAlign: "right", color: MUTED }}>
              {Math.round((count / total) * 100)}%
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

// rows: [label, count]
export const BarList = ({ rows, emptyText }) => {
  if (rows.length === 0) return <EmptyText>{emptyText}</EmptyText>;
  const max = Math.max(...rows.map(([, count]) => count));

  return (
    <Box sx={{ display: "grid", gap: 1.25, p: 2 }}>
      {rows.map(([label, count]) => (
        <Box
          key={label}
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 2fr) minmax(0, 3fr) 36px",
            alignItems: "center",
            gap: 1,
            fontSize: "0.8125rem",
          }}>
          <span>{label}</span>
          <Box
            sx={{
              width: `${(count / max) * 100}%`,
              height: 14,
              borderRadius: "0 4px 4px 0",
              backgroundColor: BLUE,
            }}
          />
          <Box component="b" sx={{ textAlign: "right" }}>
            {count.toLocaleString()}
          </Box>
        </Box>
      ))}
    </Box>
  );
};

const AgeBar = ({ count, max, isMale }) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: isMale ? "row-reverse" : "row",
      alignItems: "center",
      gap: 0.75,
    }}>
    <Box
      sx={{
        width: `${(count / max) * 80}%`,
        height: 16,
        borderRadius: isMale ? "4px 0 0 4px" : "0 4px 4px 0",
        backgroundColor: isMale ? BLUE : ORANGE,
      }}
    />
    {count > 0 && count.toLocaleString()}
  </Box>
);

export const AgeChart = ({ groups }) => {
  const hasPeople = ({ male, female }) => male + female > 0;
  const first = groups.findIndex(hasPeople);
  if (first === -1) return <EmptyText>No birth dates yet</EmptyText>;

  // Oldest on top; empty groups at either end are left out.
  const rows = groups
    .slice(first, groups.findLastIndex(hasPeople) + 1)
    .reverse();
  const max = Math.max(...rows.flatMap(({ male, female }) => [male, female]));

  return (
    <>
      <Legend labels={["Male", "Female"]} />
      <Box sx={{ display: "grid", gap: 0.5, p: 2, pt: 1.5 }}>
        {rows.map(({ age, male, female }) => (
          <Tooltip
            key={age}
            title={`${age}: ${male} male, ${female} female, ${male + female} total`}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) 76px minmax(0, 1fr)",
                alignItems: "center",
                fontSize: "0.7813rem",
                "&:hover": { backgroundColor: "var(--bg-subtle)" },
              }}>
              <AgeBar count={male} max={max} isMale />
              <Box sx={{ textAlign: "center", color: MUTED }}>{age}</Box>
              <AgeBar count={female} max={max} />
            </Box>
          </Tooltip>
        ))}
      </Box>
    </>
  );
};

Swatch.propTypes = { color: PropTypes.string };
Legend.propTypes = { labels: PropTypes.array };
TrendChart.propTypes = { trend: PropTypes.array };
RingChart.propTypes = { rows: PropTypes.array };
BarList.propTypes = { rows: PropTypes.array, emptyText: PropTypes.string };
AgeBar.propTypes = {
  count: PropTypes.number,
  max: PropTypes.number,
  isMale: PropTypes.bool,
};
AgeChart.propTypes = { groups: PropTypes.array };
