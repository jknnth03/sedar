import { Box, IconButton, Typography } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PdpRows, { PdpField, deleteButtonSx } from "./PdpRows";
import {
  ACTION_COLUMNS,
  RESOURCE_COLUMNS,
  ROW_COLUMNS,
  newAction,
  newResource,
} from "./pdpFormUtils";

const groupTitleSx = {
  fontSize: "0.8125rem",
  fontWeight: 700,
  color: "var(--accent-on-bg)",
  borderTop: "1px solid #eef0f3",
  mt: 2,
  pt: 1.5,
  mb: 1,
};

const PdpGoalCard = ({
  goal,
  number,
  errors,
  canRemove,
  onChange,
  onRemove,
  sx,
}) => {
  const set = (field) => (value) =>
    onChange(goal.key, (prev) => ({ ...prev, [field]: value }));
  const setRows = (list) => (getRows) =>
    onChange(goal.key, (prev) => ({ ...prev, [list]: getRows(prev[list]) }));

  return (
    <Box sx={sx}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: 42,
          px: 2,
          borderBottom: "1px solid #e5e7eb",
        }}>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: "0.9063rem",
            color: "var(--accent-on-bg)",
          }}>
          Goal {number}
        </Typography>
        {canRemove && (
          <IconButton
            size="small"
            aria-label={`Remove goal ${number}`}
            onClick={onRemove}
            sx={deleteButtonSx}>
            <DeleteOutlineIcon sx={{ fontSize: "1.25rem" }} />
          </IconButton>
        )}
      </Box>

      <Box sx={{ p: 2 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: ROW_COLUMNS },
            gap: 1.5,
          }}>
          <Box sx={{ gridColumn: { sm: "span 3" }, minWidth: 0 }}>
            <PdpField
              label="Description"
              value={goal.description}
              maxLength={255}
              error={errors[`${goal.key}.description`]}
              onChange={set("description")}
            />
          </Box>
          <PdpField
            label="Target Date"
            type="date"
            value={goal.target_date}
            error={errors[`${goal.key}.target_date`]}
            onChange={set("target_date")}
          />
        </Box>

        <Typography sx={groupTitleSx}>Actions</Typography>
        <PdpRows
          rows={goal.actions}
          columns={ACTION_COLUMNS}
          errors={errors}
          emptyText="No actions"
          addLabel="Add action"
          minRows={1}
          createRow={newAction}
          onChange={setRows("actions")}
        />

        <Typography sx={groupTitleSx}>Resources</Typography>
        <PdpRows
          rows={goal.resources}
          columns={RESOURCE_COLUMNS}
          errors={errors}
          emptyText="No resources"
          addLabel="Add resource"
          createRow={newResource}
          onChange={setRows("resources")}
        />
      </Box>
    </Box>
  );
};

export default PdpGoalCard;
