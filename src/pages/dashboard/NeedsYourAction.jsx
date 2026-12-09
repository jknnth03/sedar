import { useState } from "react";
import { useNavigate } from "react-router";
import PropTypes from "prop-types";
import { Alert, Box, ButtonBase, Typography } from "@mui/material";
import {
  AssignmentOutlined as DaIcon,
  ChevronRight as ChevronRightIcon,
  MoveToInboxOutlined as ProcessIcon,
  ReplyOutlined as SentBackIcon,
  VerifiedUserOutlined as ApprovalIcon,
} from "@mui/icons-material";
import { useShowDashboardQuery } from "../../features/api/usermanagement/dashboardApi";
import DashboardCard, { SectionTitle } from "./DashboardCard";
import { getActionGroups } from "./dashboardRows";
import { ActionSkeleton } from "./DashboardSkeletons";
import { BORDER, MUTED, NAVY, OVERDUE, TILE_GRID } from "./dashboardStyles";

const ICONS = {
  approval: {
    Icon: ApprovalIcon,
    color: "var(--accent-on-bg)",
    background: "color-mix(in srgb, var(--accent-on-bg) 14%, transparent)",
  },
  sent: {
    Icon: SentBackIcon,
    color: OVERDUE,
    background: "color-mix(in srgb, #b3261e 14%, transparent)",
  },
  da: {
    Icon: DaIcon,
    color: "#1b7f4b",
    background: "color-mix(in srgb, #1b7f4b 16%, transparent)",
  },
  process: {
    Icon: ProcessIcon,
    color: "#b4500f",
    background: "color-mix(in srgb, #b4500f 16%, transparent)",
  },
};

const OverdueText = ({ count }) =>
  count > 0 && (
    <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: OVERDUE }}>
      {count} overdue
    </Typography>
  );

const ActionTile = ({ group, isOpen, onClick }) => {
  const { Icon, color, background } = ICONS[group.key];
  return (
    <ButtonBase
      onClick={onClick}
      disabled={group.total === 0}
      aria-pressed={isOpen}
      sx={{
        justifyContent: "flex-start",
        gap: 1.25,
        p: 1.5,
        textAlign: "left",
        backgroundColor: "var(--bg-paper)",
        border: isOpen ? `1px solid ${NAVY}` : BORDER,
        boxShadow: isOpen ? `0 0 0 1px ${NAVY}` : "none",
        borderRadius: "8px",
        "&:hover": { borderColor: "var(--accent-on-bg)" },
        "&.Mui-disabled": { opacity: 0.45 },
      }}>
      <Box
        sx={{
          display: "flex",
          p: 0.75,
          borderRadius: "8px",
          color,
          backgroundColor: background,
        }}>
        <Icon sx={{ fontSize: "1.25rem" }} />
      </Box>
      <Box>
        <Typography
          sx={{
            fontSize: "1.5rem",
            fontWeight: 700,
            lineHeight: 1.15,
            color: "var(--accent-on-bg)",
          }}>
          {group.total}
        </Typography>
        <Typography
          sx={{
            fontSize: "0.8125rem",
            lineHeight: 1.3,
            color: "var(--text-secondary)",
          }}>
          {group.label}
        </Typography>
        <OverdueText count={group.overdue} />
      </Box>
    </ButtonBase>
  );
};

const ActionRow = ({ row, onClick }) => (
  <ButtonBase
    onClick={onClick}
    sx={{
      gap: 1,
      px: 2,
      py: 1,
      textAlign: "left",
      borderBottom: "1px solid #f1f2f5",
      "&:hover": { backgroundColor: "var(--bg-subtle)" },
    }}>
    <Box sx={{ flex: 1 }}>
      <Typography sx={{ fontSize: "0.875rem" }}>{row.label}</Typography>
      {row.status && (
        <Typography sx={{ fontSize: "0.75rem", color: MUTED }}>
          {row.status}
        </Typography>
      )}
      <OverdueText count={row.overdue} />
    </Box>
    <Typography sx={{ fontSize: "0.875rem", fontWeight: 700 }}>
      {row.count}
    </Typography>
    <ChevronRightIcon sx={{ fontSize: "1.125rem", color: MUTED }} />
  </ButtonBase>
);

const NeedsYourAction = ({ permissions }) => {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useShowDashboardQuery();
  const [selected, setSelected] = useState(null);

  const groups = getActionGroups(data?.result, permissions);
  const withCount = groups.filter((group) => group.total > 0);
  const open = withCount.find(({ key }) => key === selected) ?? withCount[0];
  const isReady = !isLoading && !isError;

  return (
    <Box component="section">
      <SectionTitle>Needs your action</SectionTitle>

      {isLoading && <ActionSkeleton tiles={groups.length} />}
      {isError && (
        <Alert severity="error">Could not load your pending items.</Alert>
      )}

      {isReady && !open && (
        <Box
          sx={{
            py: 5,
            textAlign: "center",
            backgroundColor: "var(--bg-paper)",
            border: BORDER,
            borderRadius: "8px",
          }}>
          <Typography
            sx={{
              fontSize: "1.125rem",
              fontWeight: 700,
              color: "var(--accent-on-bg)",
            }}>
            You&apos;re all caught up
          </Typography>
          <Typography sx={{ fontSize: "0.875rem", color: MUTED }}>
            Nothing is waiting for you right now.
          </Typography>
        </Box>
      )}

      {isReady && open && (
        <>
          <Box sx={{ ...TILE_GRID, mb: 1.5 }}>
            {groups.map((group) => (
              <ActionTile
                key={group.key}
                group={group}
                isOpen={group.key === open.key}
                onClick={() => setSelected(group.key)}
              />
            ))}
          </Box>
          <DashboardCard title={open.label}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              }}>
              {open.rows.map((row) => (
                <ActionRow
                  key={`${row.label}-${row.status}`}
                  row={row}
                  onClick={() => navigate(row.to)}
                />
              ))}
            </Box>
          </DashboardCard>
        </>
      )}
    </Box>
  );
};

OverdueText.propTypes = { count: PropTypes.number };
ActionTile.propTypes = {
  group: PropTypes.object,
  isOpen: PropTypes.bool,
  onClick: PropTypes.func,
};
ActionRow.propTypes = { row: PropTypes.object, onClick: PropTypes.func };
NeedsYourAction.propTypes = { permissions: PropTypes.array };

export default NeedsYourAction;
