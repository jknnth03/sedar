import { Box, Button, Chip, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import dayjs from "dayjs";
import PdpGoalCard from "./PdpGoalCard";
import PdpRows, { PdpField, linkButtonSx } from "./PdpRows";
import { SESSION_COLUMNS, newGoal, newSession } from "./pdpFormUtils";
import { getStatusColor, getStatusLabel } from "./PdpModalStyles";

const NAVY = "rgb(33, 61, 112)";

const cardSx = {
  backgroundColor: "var(--bg-paper)",
  border: "1px solid #d9dde5",
  borderRadius: "8px",
  mb: 2,
};

const CardTitle = ({ children }) => (
  <Typography
    sx={{
      px: 2,
      py: 1.25,
      fontWeight: 700,
      fontSize: "0.9063rem",
      color: "var(--accent-on-bg)",
      borderBottom: "1px solid #e5e7eb",
    }}>
    {children}
  </Typography>
);

const getMovement = (task) => {
  const assignment = task.developmental_assignment;
  const date = (value) => dayjs(value).format("MMM D, YYYY");
  return [
    `${task.from_position_title} → ${task.to_position_title}`,
    assignment?.start_date &&
      assignment?.end_date &&
      `${date(assignment.start_date)} to ${date(assignment.end_date)}`,
  ]
    .filter(Boolean)
    .join(" · ");
};

// The view already shows the employee and the movement, so only the edit form repeats them here.
export const PdpSummary = ({ task, isEditing = false, superior }) => {
  const reference = task.developmental_assignment?.reference_number;
  const title = isEditing ? task.employee_name : reference;
  const details = isEditing
    ? [reference, getMovement(task)].filter(Boolean).join(" · ")
    : superior && `Superior: ${superior}`;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        px: 3,
        py: 1.5,
        borderBottom: "1px solid var(--border-color)",
      }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600, color: "var(--accent-on-bg)" }}>
          {title || "N/A"}
        </Typography>
        {details && (
          <Typography sx={{ fontSize: "0.8125rem", color: "#5b6472" }}>
            {details}
          </Typography>
        )}
      </Box>
      <Chip
        label={getStatusLabel(task.status)}
        sx={{
          backgroundColor: getStatusColor(task.status),
          color: "white",
          fontWeight: 600,
        }}
      />
    </Box>
  );
};

// The edit form: objective, goals and coaching sessions.
const PdpContent = ({ form, errors, onChange }) => {
  const updateList = (list, getRows) =>
    onChange((prev) => ({ ...prev, [list]: getRows(prev[list]) }));
  const updateGoal = (key, getGoal) =>
    updateList("goals", (goals) =>
      goals.map((goal) => (goal.key === key ? getGoal(goal) : goal)),
    );

  return (
    <>
      <Box sx={cardSx}>
        <Box sx={{ p: 2 }}>
          <PdpField
            label="Development Plan Objective"
            value={form.objective}
            maxLength={2000}
            minRows={2}
            error={errors.objective}
            onChange={(objective) =>
              onChange((prev) => ({ ...prev, objective }))
            }
          />
        </Box>
      </Box>

      {form.goals.map((goal, index) => (
        <PdpGoalCard
          key={goal.key}
          goal={goal}
          number={index + 1}
          errors={errors}
          canRemove={form.goals.length > 1}
          onChange={updateGoal}
          onRemove={() =>
            updateList("goals", (goals) =>
              goals.filter((other) => other.key !== goal.key),
            )
          }
          sx={cardSx}
        />
      ))}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={() => {
          const added = newGoal();
          updateList("goals", (goals) => [...goals, added]);
        }}
        sx={{ ...linkButtonSx, mb: 2 }}>
        Add goal
      </Button>

      <Box sx={cardSx}>
        <CardTitle>Coaching Sessions</CardTitle>
        <Box sx={{ p: 2 }}>
          <PdpRows
            rows={form.sessions}
            columns={SESSION_COLUMNS}
            errors={errors}
            emptyText="No coaching sessions"
            addLabel="Add session"
            createRow={() => newSession(form.sessions.length + 1)}
            onChange={(getRows) => updateList("sessions", getRows)}
          />
        </Box>
      </Box>
    </>
  );
};

export default PdpContent;
