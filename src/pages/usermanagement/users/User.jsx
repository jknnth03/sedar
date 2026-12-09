import SearchBar from "../../../reusable-components/table-search/TableSearch";
import { useState, useCallback } from "react";
import { Typography, Box, Badge, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import PendingUserAccount from "./PendingUserAccount";
import ActiveUserAccount from "./ActiveUserAccount";
import "../../GeneralStyle.scss";
import useDebounce from "../../../hooks/useDebounce";
import { useRememberQueryParams } from "../../../hooks/useRememberQueryParams";
import "../../GeneralStyle.scss";
import "../../GeneralTable.scss";
import {
  styles,
  StyledTabs,
  StyledTab,
} from "../../forms/manpowerform/FormSubmissionStyles";

const CustomSearchBar = ({ showArchived, onFilterClick, ...props }) => (
  <SearchBar
    {...props}
    showArchived={showArchived}
    setShowArchived={() => onFilterClick?.()}
    placeholder="Search Users..."
  />
);

const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`user-tabpanel-${index}`}
      aria-labelledby={`user-tab-${index}`}
      style={{
        height: "100%",
        overflow: "hidden",
        minWidth: 0,
        display: value === index ? "flex" : "none",
        flexDirection: "column",
      }}
      {...other}>
      {value === index && <Box sx={styles.tabPanel}>{children}</Box>}
    </div>
  );
};

const User = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between(600, 1038));
  const isVerySmall = useMediaQuery("(max-width:369px)");

  const [currentParams, setQueryParams] = useRememberQueryParams();

  const tabMap = {
    0: "active",
    1: "pending",
  };

  const reverseTabMap = {
    active: 0,
    pending: 1,
  };

  const [activeTab, setActiveTab] = useState(
    reverseTabMap[currentParams?.tab] ?? 0,
  );
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState(currentParams?.q ?? "");
  const [showArchived, setShowArchived] = useState(false);

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const handleTabChange = useCallback(
    (event, newValue) => {
      setActiveTab(newValue);
      setPage(0);
      setQueryParams(
        {
          tab: tabMap[newValue],
          q: searchQuery,
        },
        { retain: true },
      );
    },
    [setQueryParams, searchQuery],
  );

  const handleSearchChange = useCallback(
    (query) => {
      setSearchQuery(query);
      setPage(0);
      setQueryParams(
        {
          tab: tabMap[activeTab],
          q: query,
        },
        { retain: true },
      );
    },
    [setQueryParams, activeTab],
  );

  const handleFilterClick = useCallback(() => {
    setShowArchived((prev) => !prev);
    setPage(0);
  }, []);

  const handlePageChange = useCallback((event, newPage) => {
    setPage(newPage);
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }, []);

  const a11yProps = (index) => {
    return {
      id: `user-tab-${index}`,
      "aria-controls": `user-tabpanel-${index}`,
    };
  };

  const tabsData = [
    {
      label: "ACTIVE USER ACCOUNT",
      badgeCount: 0,
    },
    {
      label: "PENDING USER ACCOUNT",
      badgeCount: 0,
    },
  ];

  return (
    <>
      <Box sx={styles.mainContainer}>
        <Box
          sx={{
            ...styles.headerContainer,
            ...(isMobile && styles.headerContainerMobile),
            ...(isTablet && styles.headerContainerTablet),
          }}>
          <Box
            sx={{
              ...styles.headerTitle,
              ...(isMobile && styles.headerTitleMobile),
            }}>
            <Typography
              className="header"
              sx={{
                ...styles.headerTitleText,
                ...(isMobile && styles.headerTitleTextMobile),
                ...(isVerySmall && styles.headerTitleTextVerySmall),
                paddingRight: "14px",
              }}>
              USERS
            </Typography>
          </Box>

          <CustomSearchBar
            searchQuery={searchQuery}
            setSearchQuery={handleSearchChange}
            showArchived={showArchived}
            onFilterClick={handleFilterClick}
            isLoading={false}
          />
        </Box>

        <Box sx={styles.tabsSection}>
          <StyledTabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="User tabs"
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              ...styles.tabsStyled,
              ...(isVerySmall && styles.tabsStyledVerySmall),
            }}>
            {tabsData.map((tab, index) => (
              <StyledTab
                key={index}
                label={
                  tab.badgeCount > 0 ? (
                    <Badge
                      badgeContent={tab.badgeCount}
                      color="error"
                      sx={{
                        ...styles.tabBadge,
                        ...(isVerySmall && styles.tabBadgeVerySmall),
                      }}>
                      {tab.label}
                    </Badge>
                  ) : (
                    tab.label
                  )
                }
                {...a11yProps(index)}
              />
            ))}
          </StyledTabs>
        </Box>

        <Box sx={styles.tabsContainer}>
          <TabPanel value={activeTab} index={0}>
            <ActiveUserAccount
              page={page}
              rowsPerPage={rowsPerPage}
              searchQuery={debouncedSearchQuery}
              showArchived={showArchived}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            <PendingUserAccount
              page={page}
              rowsPerPage={rowsPerPage}
              searchQuery={debouncedSearchQuery}
              showArchived={showArchived}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
            />
          </TabPanel>
        </Box>
      </Box>
    </>
  );
};

export default User;
