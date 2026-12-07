import dayjs from "dayjs";

// Every row has three text columns, a date column and the remove button, so the dates line up in all sections.
// `span` is how many of the text columns a field takes. `maxLength` follows the backend.
export const ROW_COLUMNS = "repeat(3, minmax(0, 1fr)) 170px 32px";

export const ACTION_COLUMNS = [
  { field: "activity", label: "Activity", span: 2, maxLength: 500 },
  { field: "expected_progress", label: "Expected Progress", maxLength: 255 },
  { field: "due_date", label: "Due Date", type: "date" },
];
export const RESOURCE_COLUMNS = [
  { field: "resource_item", label: "Resource Item", maxLength: 255 },
  { field: "description", label: "Description", maxLength: 500 },
  { field: "person_in_charge", label: "Person in Charge", maxLength: 255 },
  { field: "due_date", label: "Due Date", type: "date" },
];
export const SESSION_COLUMNS = [
  { field: "month_label", label: "Month Label", maxLength: 255 },
  { field: "commitment", label: "Commitment", span: 2, maxLength: 500 },
  { field: "session_date", label: "Session Date", type: "date" },
];
const GOAL_COLUMNS = [
  { field: "description" },
  { field: "target_date", type: "date" },
];

export const REQUIRED = "Required";
const MIN_OBJECTIVE = 10;

let lastKey = 0;
const nextKey = () => `pdp-${(lastKey += 1)}`;

// `savedDate` is the date already stored for the row: it may stay even when it is in the past.
const toRow = (columns, data = {}) => {
  const row = { key: nextKey() };
  columns.forEach(({ field, type }) => {
    if (type === "date") {
      row[field] = data[field] ? dayjs(data[field]) : null;
      row.savedDate = toDateString(row[field]);
    } else {
      row[field] = data[field] ?? "";
    }
  });
  return row;
};

const toDateString = (date) =>
  date?.isValid() ? date.format("YYYY-MM-DD") : null;

export const newAction = () => toRow(ACTION_COLUMNS);
export const newResource = () => toRow(RESOURCE_COLUMNS);
export const newSession = (number) =>
  toRow(SESSION_COLUMNS, {
    month_label: `${number}${["st", "nd", "rd"][number - 1] ?? "th"} Month`,
  });
export const newGoal = () => ({
  ...toRow(GOAL_COLUMNS),
  actions: [newAction()],
  resources: [],
});

export const toForm = (task) => ({
  objective: task.development_plan_objective ?? "",
  goals: (task.goals ?? []).map((goal) => ({
    ...toRow(GOAL_COLUMNS, goal),
    actions: (goal.actions ?? []).map((action) => ({
      ...toRow(ACTION_COLUMNS, action),
      date_accomplished: action.date_accomplished ?? null,
    })),
    resources: (goal.resources ?? []).map((resource) =>
      toRow(RESOURCE_COLUMNS, resource),
    ),
  })),
  sessions: (task.coaching_sessions ?? []).map((session) =>
    toRow(SESSION_COLUMNS, session),
  ),
});

// The rows of each part of the paper form; actions carry the number of their goal.
export const getPdpLists = (task) => {
  const { goals, sessions } = toForm(task);
  const numbered = goals.map((goal, index) => ({ ...goal, number: index + 1 }));
  return {
    goals: numbered,
    actions: numbered.flatMap(({ actions, number }) =>
      actions.map((action) => ({ ...action, number })),
    ),
    resources: goals.flatMap(({ resources }) => resources),
    sessions,
  };
};

// Editing starts with at least one goal, and one action on every goal.
export const withStarterRows = (form) => ({
  ...form,
  goals: form.goals.length
    ? form.goals.map((goal) =>
        goal.actions.length ? goal : { ...goal, actions: [newAction()] },
      )
    : [newGoal()],
});

const isBlankValue = (value) =>
  typeof value === "string" ? !value.trim() : value === null;
const isBlankRow = (row, columns) =>
  columns.every(({ field }) => isBlankValue(row[field]));
// The month label is filled in for the user, so it does not count.
const isBlankSession = (session) =>
  isBlankRow(
    session,
    SESSION_COLUMNS.filter(({ field }) => field !== "month_label"),
  );

// A draft leaves out the rows that were not filled in at all.
const withoutBlankRows = (form) => ({
  ...form,
  goals: form.goals
    .map((goal) => ({
      ...goal,
      actions: goal.actions.filter((row) => !isBlankRow(row, ACTION_COLUMNS)),
      resources: goal.resources.filter(
        (row) => !isBlankRow(row, RESOURCE_COLUMNS),
      ),
    }))
    .filter(
      (goal) =>
        !isBlankRow(goal, GOAL_COLUMNS) ||
        goal.actions.length > 0 ||
        goal.resources.length > 0,
    ),
  sessions: form.sessions.filter((session) => !isBlankSession(session)),
});

const getFormToSave = (form, saveAs) =>
  saveAs === "draft" ? withoutBlankRows(form) : form;

const getDateError = (date, savedDate) => {
  if (!date.isValid()) return "Not a valid date";
  const isPast = date.isBefore(dayjs(), "day");
  return isPast && toDateString(date) !== savedDate
    ? "Cannot be in the past"
    : null;
};

// Returns { "<row key>.<field>": message }, plus `objective`.
export const getErrors = (form, saveAs) => {
  const errors = {};
  const { objective, goals, sessions } = getFormToSave(form, saveAs);

  const check = (row, columns) =>
    columns.forEach(({ field, type }) => {
      const value = row[field];
      const error = isBlankValue(value)
        ? REQUIRED
        : type === "date" && getDateError(value, row.savedDate);
      if (error) errors[`${row.key}.${field}`] = error;
    });

  if (saveAs === "submit") {
    if (isBlankValue(objective)) errors.objective = REQUIRED;
    else if (objective.trim().length < MIN_OBJECTIVE)
      errors.objective = `Must be at least ${MIN_OBJECTIVE} characters`;
  }
  goals.forEach((goal) => {
    check(goal, GOAL_COLUMNS);
    goal.actions.forEach((action) => check(action, ACTION_COLUMNS));
    goal.resources.forEach((resource) => check(resource, RESOURCE_COLUMNS));
  });
  sessions.forEach((session) => check(session, SESSION_COLUMNS));
  return errors;
};

const toData = (row, columns) =>
  Object.fromEntries(
    columns.map(({ field, type }) => [
      field,
      type === "date" ? toDateString(row[field]) : row[field],
    ]),
  );

// The backend links actions and resources to their goal by the goal's temporary id.
export const toPayload = (form, saveAs) => {
  const { objective, goals, sessions } = getFormToSave(form, saveAs);
  const goalId = (index) => `temp-goal-${index + 1}`;
  const collect = (list, columns, getExtra = () => ({})) =>
    goals.flatMap((goal, index) =>
      goal[list].map((row) => ({
        id: `temp-${row.key}`,
        pdp_goal_id: goalId(index),
        ...toData(row, columns),
        ...getExtra(row),
      })),
    );

  return {
    action: saveAs === "draft" ? "save_draft" : "submit_for_validation",
    development_plan_objective: objective,
    goals: goals.map((goal, index) => ({
      id: goalId(index),
      goal_number: index + 1,
      ...toData(goal, GOAL_COLUMNS),
    })),
    actions: collect("actions", ACTION_COLUMNS, (action) => ({
      date_accomplished: action.date_accomplished ?? null,
    })),
    resources: collect("resources", RESOURCE_COLUMNS),
    coaching_sessions: sessions.map((session) => ({
      id: `temp-${session.key}`,
      ...toData(session, SESSION_COLUMNS),
    })),
  };
};
