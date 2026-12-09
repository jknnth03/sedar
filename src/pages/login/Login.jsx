import { useEffect, useRef, useState } from "react";
import {
  Box,
  TextField,
  Typography,
  Button,
  InputAdornment,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { schema } from "../../schema/ValidationSchema";
import { useNavigate, useLocation } from "react-router";
import { useSnackbar } from "notistack";
import logo from "../../assets/sedar.png";
import img from "../../assets/business.png";
import workImg from "../../assets/Work.png";
import { CONSTANT } from "../../config/router";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../features/slice/authSlice";
import { useLoginMutation } from "../../features/api/authApi";
import { useShowDashboardQuery } from "../../features/api/usermanagement/dashboardApi";
import { Visibility, VisibilityOff } from "@mui/icons-material";

export const useUserPermissions = () => {
  const [permissions, setPermissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedRole = localStorage.getItem("userRole");
    if (storedRole) {
      try {
        const roleData = JSON.parse(storedRole);
        setPermissions(roleData.accessPermissions || []);
      } catch (error) {
        console.error("Error parsing user role:", error);
        setPermissions([]);
      }
    }
    setIsLoading(false);
  }, []);

  const hasPermission = (permission) => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (permissionList) => {
    return permissionList.some((permission) =>
      permissions.includes(permission),
    );
  };

  const hasAllPermissions = (permissionList) => {
    return permissionList.every((permission) =>
      permissions.includes(permission),
    );
  };

  return {
    permissions,
    isLoading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
};

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const [showPassword, setShowPassword] = useState(false);
  const [shouldFetchDashboard, setShouldFetchDashboard] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [login] = useLoginMutation();
  const logoutSnackbarShown = useRef(false);

  const {
    data: dashboardData,
    error: dashboardError,
    isLoading: dashboardLoading,
    refetch: refetchDashboard,
  } = useShowDashboardQuery(undefined, {
    skip: !shouldFetchDashboard,
    refetchOnMountOrArgChange: true,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { username: "", password: "" },
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/");
      return;
    }

    if (location.state?.loggedOut && !logoutSnackbarShown.current) {
      logoutSnackbarShown.current = true;
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  useEffect(() => {
    if (shouldFetchDashboard && dashboardData && !dashboardLoading) {
      setShouldFetchDashboard(false);
    }

    if (shouldFetchDashboard && dashboardError) {
      setShouldFetchDashboard(false);
    }
  }, [dashboardData, dashboardError, dashboardLoading, shouldFetchDashboard]);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const onSubmit = async (data) => {
    setIsLoggingIn(true);
    try {
      const res = await login(data).unwrap();

      localStorage.setItem("token", res.token);
      localStorage.setItem("user", JSON.stringify(res.user));

      if (res.user.role) {
        localStorage.setItem(
          "userRole",
          JSON.stringify({
            roleId: res.user.role.id,
            roleName: res.user.role.name,
            accessPermissions: res.user.role.access_permissions || [],
          }),
        );
      }

      dispatch(
        setCredentials({
          user: res.user,
          token: res.token,
        }),
      );

      setShouldFetchDashboard(true);

      setTimeout(() => {
        refetchDashboard();
      }, 200);

      if (res.user.force_password_reset) {
        navigate("/changepass");
      } else {
        enqueueSnackbar("Login successful!", {
          variant: "success",
          autoHideDuration: 3000,
        });
        navigate("/");
      }
    } catch (error) {
      setIsLoggingIn(false);
      const message =
        error?.status === "FETCH_ERROR"
          ? "Can't reach the server. Check your connection and try again."
          : error?.data?.message || "Invalid username or password.";
      enqueueSnackbar(message, {
        variant: "error",
        autoHideDuration: 3000,
      });
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #FF6B35 0%, #4A90E2 50%, #FF6B35 100%)",
        // Same orange-blue gradient, dimmed for dark mode.
        '[data-theme="dark"] &': {
          background:
            "linear-gradient(135deg, #5c2a17 0%, #1b3354 50%, #5c2a17 100%)",
        },
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 20% 20%, rgba(255, 107, 53, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(74, 144, 226, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 70%, rgba(255, 193, 7, 0.2) 0%, transparent 50%)
          `,
          zIndex: 1,
        },
      }}>
      <Box
        sx={{
          position: "absolute",
          top: "10%",
          left: "5%",
          width: "60px",
          height: "60px",
          backgroundColor: "#FFD700",
          borderRadius: "50%",
          zIndex: 2,
          opacity: 0.8,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          top: "20%",
          right: "15%",
          width: "40px",
          height: "40px",
          backgroundColor: "#4A90E2",
          borderRadius: "50%",
          zIndex: 2,
          opacity: 0.7,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: "15%",
          left: "10%",
          width: "80px",
          height: "80px",
          backgroundColor: "rgba(255, 107, 53, 0.6)",
          borderRadius: "20px",
          zIndex: 2,
          transform: "rotate(45deg)",
        }}
      />

      <Box
        sx={{
          // Follows light / dark mode like the rest of the app.
          background: "var(--bg-paper)",
          borderRadius: "8px",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)",
          display: "flex",
          overflow: "hidden",
          maxWidth: "1200px",
          width: "100%",
          minHeight: "700px",
          position: "relative",
          zIndex: 3,
          animation: "fadeInScale 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
          "@keyframes fadeInScale": {
            "0%": {
              opacity: 0,
              transform: "scale(0.9) translateY(20px)",
            },
            "100%": {
              opacity: 1,
              transform: "scale(1) translateY(0)",
            },
          },
        }}>
        <Box
          sx={{
            flex: 1,
            background: "var(--bg-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            padding: "0",
            overflow: "hidden",
            "@media (max-width: 767.98px)": {
              display: "none",
            },
          }}>
          <img
            src={workImg}
            alt="Work Illustration"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
            }}
          />
        </Box>

        <Box
          className="login-form-container"
          sx={{
            flex: 1,
            padding: "20px 50px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            maxWidth: "500px",
            position: "relative",
            paddingTop: "120px",
          }}>
          <Box
            sx={{
              marginBottom: "40px",
              position: "relative",
              marginTop: "-30px",
            }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                // The navy wordmark turns light in dark mode, like the sidebar logo.
                '[data-theme="dark"] & img': {
                  filter: "brightness(0) invert(0.9)",
                },
              }}>
              <img
                src={logo}
                alt="SEDAR Logo"
                style={{
                  height: "60px",
                  width: "auto",
                }}
              />
            </Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: "800",
                color: "#FE5313",
                marginBottom: "8px",
                marginTop: "2px",
                textAlign: "center",
              }}>
              WELCOME
            </Typography>
          </Box>

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              {...register("username")}
              fullWidth
              label={CONSTANT.FIELDS.USERNAME.label}
              placeholder={CONSTANT.FIELDS.USERNAME.placeholder}
              error={!!errors.username}
              helperText={errors.username?.message}
              disabled={isLoggingIn}
              sx={{
                marginBottom: "24px",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  backgroundColor: "var(--bg-subtle)",
                  boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                  "& fieldset": {
                    borderColor: "var(--border-color)",
                    borderWidth: "1.5px",
                  },
                  "&:hover fieldset": {
                    borderColor: "#4A90E2",
                    borderWidth: "1.5px",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#4A90E2",
                    borderWidth: "2px",
                    boxShadow: "0 0 0 3px rgba(74, 144, 226, 0.1)",
                  },
                },
              }}
            />

            <TextField
              {...register("password")}
              fullWidth
              label={CONSTANT.FIELDS.PASSWORD.label}
              placeholder={CONSTANT.FIELDS.PASSWORD.placeholder}
              type={showPassword ? "text" : "password"}
              error={!!errors.password}
              helperText={errors.password?.message}
              disabled={isLoggingIn}
              sx={{
                marginBottom: "32px",
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                  backgroundColor: "var(--bg-subtle)",
                  boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                  "& fieldset": {
                    borderColor: "var(--border-color)",
                    borderWidth: "1.5px",
                  },
                  "&:hover fieldset": {
                    borderColor: "#4A90E2",
                    borderWidth: "1.5px",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#4A90E2",
                    borderWidth: "2px",
                    boxShadow: "0 0 0 3px rgba(74, 144, 226, 0.1)",
                  },
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={togglePasswordVisibility}
                      edge="end"
                      disabled={isLoggingIn}
                      sx={{ color: "var(--text-secondary)" }}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: "16px",
              }}>
              <Button
                type="submit"
                variant="contained"
                disabled={isLoggingIn}
                sx={{
                  backgroundColor: "var(--palette-primary)",
                  borderRadius: "8px",
                  padding: "12px 40px",
                  fontSize: "0.875rem",
                  fontWeight: "600",
                  textTransform: "none",
                  boxShadow: "none",
                  width: "auto",
                  minWidth: "180px",
                  maxWidth: "200px",
                  "&:hover": {
                    backgroundColor:
                      "color-mix(in srgb, var(--palette-primary) 85%, black)",
                    boxShadow: "none",
                  },
                  "&.Mui-disabled": {
                    backgroundColor: "var(--palette-primary)",
                    opacity: 0.7,
                  },
                }}>
                {isLoggingIn ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : (
                  "LOG IN"
                )}
              </Button>
            </Box>
          </form>

          <Box
            sx={{
              position: "absolute",
              bottom: "70px",
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              zIndex: 10,
            }}>
            <img
              src={img}
              alt="MIS Logo"
              style={{
                width: "48px",
                height: "48px",
              }}
            />
            <Box sx={{ display: "flex", flexDirection: "column" }}>
              <Typography
                variant="body1"
                sx={{
                  color: "var(--accent-on-bg)",
                  fontSize: "1rem",
                  fontWeight: "600",
                  lineHeight: 1.2,
                }}>
                Powered By MIS
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "var(--text-muted)",
                  fontSize: "14px",
                  lineHeight: 1.3,
                  whiteSpace: "nowrap",
                }}>
                All rights reserved
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "var(--text-muted)",
                  fontSize: "14px",
                  lineHeight: 1.3,
                  whiteSpace: "nowrap",
                }}>
                Copyright © 2025
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default LoginPage;
