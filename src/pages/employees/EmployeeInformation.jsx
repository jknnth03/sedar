import SearchBar from "../../reusable-components/table-search/TableSearch";
import * as React from "react";
import Box from "@mui/material/Box";
import {
  Typography,
  Alert,
  Snackbar,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import GeneralInformation from "./Generalinformation.jsx";
import Address from "./Address.jsx";
import PositionsEmp from "../../pages/employees/Positionsemp.jsx";
import EmpTypes from "../../pages/employees/EmpTypes.jsx";
import CONTACTS from "../../pages/employees/Contacts.jsx";
import ATTAINMENTSEMP from "../../pages/employees/Attainmentsemp.jsx";
import ACCOUNTS from "../../pages/employees/Accounts.jsx";
import FILES from "../../pages/employees/Files.jsx";
import "../../pages/GeneralStyle.scss";
import "../../pages/GeneralTable.scss";
import "../../styles/mixins.scss";
import { useRememberQueryParams } from "../../hooks/useRememberQueryParams.js";
import useDebounce from "../../hooks/useDebounce";
import EmployeeWizardForm from "./employee-wizard/EmployeeWizardForm.jsx";
import Status from "./Statuses.jsx";
import { useShowDashboardQuery } from "../../features/api/usermanagement/dashboardApi.js";
import FilterDialog from "./FilterDialog.jsx";
import EmployeesExportButton from "./EmployeesExportButton.jsx";
import {
  styles,
  StyledTabs,
  StyledTab,
} from "../../pages/forms/manpowerform/FormSubmissionStyles.jsx";

const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`employee-tabpanel-${index}`}
      aria-labelledby={`employee-tab-${index}`}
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

const CustomSearchBar = (props) => (
  <SearchBar {...props} placeholder="Search employees...">
    <EmployeesExportButton isLoading={props.isLoading} />
  </SearchBar>
);

function EmployeeInformation() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between(600, 1038));
  const isVerySmall = useMediaQuery("(max-width:369px)");

  const [currentParams, setQueryParams] = useRememberQueryParams();

  const [openModal, setOpenModal] = React.useState(false);
  const [modalMode, setModalMode] = React.useState("create");
  const [editData, setEditData] = React.useState(null);
  const [searchQuery, setSearchQuery] = React.useState(currentParams?.q ?? "");

  const [openFilterDialog, setOpenFilterDialog] = React.useState(false);
  const [filters, setFilters] = React.useState({
    name: null,
    team: null,
    idNumber: null,
    dateHiredFrom: null,
    dateHiredTo: null,
    status: "ACTIVE",
    type: null,
    department: null,
    manpower: null,
    position: null,
  });

  const [isLoading, setIsLoading] = React.useState(false);
  const [notification, setNotification] = React.useState({
    open: false,
    message: "",
    severity: "success",
  });

  const { data: dashboardData, isLoading: isDashboardLoading } =
    useShowDashboardQuery();

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const userPermissions = React.useMemo(() => {
    try {
      const userDataString = localStorage.getItem("user");
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        return userData?.role?.access_permissions || [];
      }
      return [];
    } catch (error) {
      console.error("Error parsing user permissions:", error);
      return [];
    }
  }, []);

  const hasPermission = React.useCallback(
    (permission) => {
      return userPermissions.includes(permission);
    },
    [userPermissions],
  );

  const activeFilterCount = React.useMemo(() => {
    let count = 0;
    const defaultFilters = {
      name: null,
      team: null,
      idNumber: null,
      dateHiredFrom: null,
      dateHiredTo: null,
      status: "ACTIVE",
      type: null,
      department: null,
      manpower: null,
      position: null,
    };

    Object.keys(filters).forEach((key) => {
      if (filters[key] !== defaultFilters[key] && filters[key] !== null) {
        count++;
      }
    });
    return count;
  }, [filters]);

  const sharedSearchProps = React.useMemo(
    () => ({
      searchQuery,
      debounceValue: debouncedSearchQuery,
      onSearchChange: (newSearchQuery) => {
        setSearchQuery(newSearchQuery);
        setQueryParams(
          {
            q: newSearchQuery,
            tab: tabMap[activeTab],
            ...filters,
          },
          { retain: true },
        );
      },
      onEdit: (employeeData) => {
        setModalMode("update");
        setEditData(employeeData);
        setOpenModal(true);
      },
      isLoading,
      filters,
    }),
    [searchQuery, debouncedSearchQuery, isLoading, filters],
  );

  const tabsData = React.useMemo(() => {
    const tabs = [
      {
        key: "general",
        label: "GENERAL INFORMATION",
        component: <GeneralInformation {...sharedSearchProps} />,
      },
      {
        key: "address",
        label: "ADDRESS",
        component: <Address {...sharedSearchProps} />,
      },
      {
        key: "position",
        label: "EMPLOYEE POSITION",
        component: <PositionsEmp {...sharedSearchProps} />,
      },
      {
        key: "emptype",
        label: "EMPLOYMENT TYPE",
        component: <EmpTypes {...sharedSearchProps} />,
      },
      {
        key: "attainment",
        label: "ATTAINMENT",
        component: <ATTAINMENTSEMP {...sharedSearchProps} />,
      },
      {
        key: "account",
        label: "ACCOUNT",
        component: <ACCOUNTS {...sharedSearchProps} />,
      },
      {
        key: "contact",
        label: "CONTACT",
        component: <CONTACTS {...sharedSearchProps} />,
      },
      {
        key: "file",
        label: "FILE",
        component: <FILES {...sharedSearchProps} />,
      },
    ];

    if (hasPermission("EMPLOYEES.STATUS")) {
      tabs.push({
        key: "status",
        label: "STATUS",
        component: <Status {...sharedSearchProps} />,
      });
    }

    return tabs;
  }, [sharedSearchProps, hasPermission]);

  const tabMap = React.useMemo(() => {
    const map = {};
    tabsData.forEach((tab, index) => {
      map[index] = tab.key;
    });
    return map;
  }, [tabsData]);

  const reverseTabMap = React.useMemo(() => {
    const reverseMap = Object.entries(tabMap).reduce((acc, [key, value]) => {
      acc[value] = parseInt(key);
      return acc;
    }, {});
    return reverseMap;
  }, [tabMap]);

  const [activeTab, setActiveTab] = React.useState(
    reverseTabMap[currentParams?.tab] ?? 0,
  );

  const handleTabChange = React.useCallback(
    (event, newValue) => {
      setActiveTab(newValue);
      setQueryParams(
        {
          tab: tabMap[newValue],
          q: searchQuery,
        },
        { retain: true },
      );
    },
    [setQueryParams, searchQuery, tabMap],
  );


  const handleCloseModal = React.useCallback(() => {
    setOpenModal(false);
    setModalMode("create");
    setEditData(null);
  }, []);

  const handleSubmit = React.useCallback(
    async (data, mode) => {
      setIsLoading(true);

      try {
        if (mode === "create") {
          setNotification({
            open: true,
            message: "Employee created successfully!",
            severity: "success",
          });
        } else {
          setNotification({
            open: true,
            message: "Employee updated successfully!",
            severity: "success",
          });
        }

        handleCloseModal();
      } catch  {
        setNotification({
          open: true,
          message: `Failed to ${mode} employee. Please try again.`,
          severity: "error",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [handleCloseModal],
  );

  const handleSearchChange = React.useCallback(
    (newSearchQuery) => {
      setSearchQuery(newSearchQuery);
      setQueryParams(
        {
          q: newSearchQuery,
          tab: tabMap[activeTab],
          ...filters,
        },
        { retain: true },
      );
    },
    [setQueryParams, activeTab, filters, tabMap],
  );

  const handleOpenFilterDialog = React.useCallback(() => {
    setOpenFilterDialog(true);
  }, []);

  const handleCloseFilterDialog = React.useCallback(() => {
    setOpenFilterDialog(false);
  }, []);

  const handleApplyFilters = React.useCallback(
    (newFilters) => {
      setFilters(newFilters);
      setQueryParams(
        {
          q: searchQuery,
          tab: tabMap[activeTab],
          ...newFilters,
        },
        { retain: true },
      );
      setOpenFilterDialog(false);
    },
    [setQueryParams, searchQuery, activeTab, tabMap],
  );

  const handleCloseNotification = React.useCallback((event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setNotification((prev) => ({ ...prev, open: false }));
  }, []);

  const a11yProps = (index) => {
    return {
      id: `employee-tab-${index}`,
      "aria-controls": `employee-tabpanel-${index}`,
    };
  };

  return (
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
            {isVerySmall ? "EMPLOYEE INFO" : "EMPLOYEE INFORMATION"}
          </Typography>
        </Box>

        <CustomSearchBar
          searchQuery={searchQuery}
          setSearchQuery={handleSearchChange}
          onOpenFilter={handleOpenFilterDialog}
          isLoading={isLoading}
          activeFilterCount={activeFilterCount}
        />
      </Box>

      <Box sx={styles.tabsSection}>
        <StyledTabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="employee information tabs"
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            ...styles.tabsStyled,
            ...(isVerySmall && styles.tabsStyledVerySmall),
          }}>
          {tabsData.map((tab, index) => (
            <StyledTab
              key={tab.key}
              label={
                isVerySmall && tab.label.length > 12
                  ? tab.label
                      .replace("EMPLOYEE ", "EMP ")
                      .replace("INFORMATION", "INFO")
                      .replace("POSITION", "POS")
                      .replace("EMPLOYMENT ", "EMP ")
                  : tab.label
              }
              {...a11yProps(index)}
            />
          ))}
        </StyledTabs>
      </Box>

      <Box sx={styles.tabsContainer}>
        {tabsData.map((tab, index) => (
          <TabPanel key={tab.key} value={activeTab} index={index}>
            {tab.component}
          </TabPanel>
        ))}
      </Box>

      <EmployeeWizardForm
        open={openModal}
        onClose={handleCloseModal}
        mode={modalMode}
        initialData={editData}
        onSubmit={handleSubmit}
      />

      <FilterDialog
        open={openFilterDialog}
        onClose={handleCloseFilterDialog}
        filters={filters}
        onApplyFilters={handleApplyFilters}
      />

      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert
          onClose={handleCloseNotification}
          severity={notification.severity}
          variant="filled"
          sx={{
            width: "100%",
            fontWeight: 500,
            "& .MuiAlert-message": {
              fontSize: "0.875rem",
            },
          }}>
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default EmployeeInformation;
