import { useEffect, useState } from "react";
import { Navigate, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import {
    selectIsAuthenticated,
    selectCurrentUser,
    selectAuthStatus,
    clearCredentials,
    checkAuthStatus,
    setCredentials,
} from "../../store/slices/authslice";
import type { AppDispatch } from "../../store";
import { roleService } from "../../services/roleService";

// Helper to check if role is allowed in Admin panel (any role except 'student')
const isAllowedRole = (role?: string | null): boolean => {
    if (!role) return false;
    const r = String(role).trim().toLowerCase();
    return r !== "student";
};

// Map URL paths to permission keys
const getPermKeyForPath = (pathname: string): string | null => {
    const p = pathname.toLowerCase();
    if (p === "/" || p === "") return "dashboard";
    if (p.startsWith("/banner")) return "banner";
    if (p.startsWith("/courses") || p.startsWith("/bundles")) return "courses";
    if (p.startsWith("/categories") || p.startsWith("/add-category")) return "categories";
    if (p.startsWith("/events") || p.startsWith("/event")) return "events";
    if (p.startsWith("/jobs")) return "jobs";
    if (p.startsWith("/leads") || p.startsWith("/form-elements")) return "leads";
    if (p.startsWith("/users") || p.startsWith("/roles")) return "users";
    if (p.startsWith("/news")) return "news";
    if (p.startsWith("/forum")) return "forum";
    if (p.startsWith("/students")) return "students";
    if (p.startsWith("/reporters")) return "reporters";
    if (p.startsWith("/assignments")) return "assignments";
    if (p.startsWith("/queries")) return "queries";
    if (p.startsWith("/requests") || p.startsWith("/support-tickets")) return "requests";
    if (p.startsWith("/chat")) return "chat";
    if (p.startsWith("/coupons")) return "coupons";
    if (p.startsWith("/device-approvals")) return "device_approvals";
    if (p.startsWith("/testimonials")) return "testimonials";
    if (p.startsWith("/ai-tool")) return "ai_tool";
    if (p.startsWith("/leaderboard")) return "leaderboard";
    if (p.startsWith("/security")) return "security";
    if (p.startsWith("/sales")) return "sales_analytics";
    if (p.startsWith("/send-notification") || p.startsWith("/notification-history")) return "notifications";
    if (p.startsWith("/certificates")) return "certifications";
    if (p.startsWith("/live-classes")) return "live_classes";
    if (p.startsWith("/filters")) return "filters";
    if (p.startsWith("/quiz")) return "quizzes";
    return null;
};

const ProtectedRoute = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const location = useLocation();

    const isAuthenticated = useSelector(selectIsAuthenticated);
    const currentUser = useSelector(selectCurrentUser);
    const authStatus = useSelector(selectAuthStatus);

    // Track whether we've completed the server-side verification
    const [serverVerified, setServerVerified] = useState(false);
    const [rolePermissions, setRolePermissions] = useState<Record<string, { read: boolean }> | null>(null);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    useEffect(() => {
        const verify = async () => {
            const token =
                localStorage.getItem("accessToken") || localStorage.getItem("token");

            if (!token) {
                dispatch(clearCredentials());
                setServerVerified(true);
                setPermissionsLoaded(true);
                return;
            }

            const isCookieSession = token === "cookie-session";
            const result = await dispatch(checkAuthStatus());

            if (checkAuthStatus.fulfilled.match(result)) {
                const serverRole =
                    result.payload?.user?.role || localStorage.getItem("role");
                if (!isAllowedRole(serverRole)) {
                    dispatch(clearCredentials());
                    navigate("/signin", { replace: true });
                } else {
                    await fetchUserRolePermissions(serverRole);
                }
            } else {
                if (isCookieSession) {
                    const savedUser = localStorage.getItem("user");
                    const savedRole = localStorage.getItem("role");
                    if (savedUser && savedRole && isAllowedRole(savedRole)) {
                        try {
                            const parsedUser = JSON.parse(savedUser);
                            dispatch(
                                setCredentials({
                                    user: parsedUser,
                                    token: "cookie-session",
                                })
                            );
                            await fetchUserRolePermissions(savedRole);
                        } catch {
                            dispatch(clearCredentials());
                            navigate("/signin", { replace: true });
                        }
                    } else {
                        dispatch(clearCredentials());
                        navigate("/signin", { replace: true });
                    }
                } else {
                    dispatch(clearCredentials());
                    navigate("/signin", { replace: true });
                }
            }

            setServerVerified(true);
        };

        verify();
    }, []);

    const fetchUserRolePermissions = async (role: string) => {
        const r = String(role).trim().toLowerCase();
        if (r === "admin" || r === "super_admin") {
            setRolePermissions(null); // Full access
            setPermissionsLoaded(true);
            return;
        }
        try {
            const res = await roleService.getRoles();
            if (res.success && res.data) {
                const found = res.data.find(
                    (item) => item.key === r || item.name.toLowerCase() === r
                );
                if (found && found.permissions) {
                    setRolePermissions(found.permissions);
                }
            }
        } catch (e) {
            console.error("Failed to fetch role permissions in ProtectedRoute:", e);
        } finally {
            setPermissionsLoaded(true);
        }
    };

    useEffect(() => {
        const handleUnauthorized = () => {
            dispatch(clearCredentials());
            navigate("/signin", { replace: true });
        };

        window.addEventListener('auth:unauthorized', handleUnauthorized);
        return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
    }, [dispatch, navigate]);

    if (!serverVerified || authStatus === "loading" || !permissionsLoaded) {
        return (
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100vh",
                    background: "#f9fafb",
                }}
            >
                <div
                    style={{
                        width: 40,
                        height: 40,
                        border: "4px solid #e5e7eb",
                        borderTop: "4px solid #6366f1",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                    }}
                />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/signin" replace />;
    }

    const serverRole = (currentUser?.role || localStorage.getItem("role") || "").trim().toLowerCase();
    if (!isAllowedRole(serverRole)) {
        return <Navigate to="/signin" replace />;
    }

    // Check path permissions for custom non-admin roles
    if (serverRole !== "admin" && serverRole !== "super_admin" && rolePermissions) {
        const permKey = getPermKeyForPath(location.pathname);
        if (permKey) {
            const perm = rolePermissions[permKey];
            if (perm && perm.read === false) {
                return (
                    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-6">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 max-w-md w-full text-center shadow-xl space-y-5">
                            <div className="w-16 h-16 bg-rose-100 dark:bg-rose-950/50 rounded-full flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
                                <ShieldAlert className="w-8 h-8" />
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    Access Denied
                                </h2>
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    You do not have permission to access the{" "}
                                    <span className="font-semibold text-gray-900 dark:text-white capitalize">
                                        {permKey.replace(/_/g, " ")}
                                    </span>{" "}
                                    module. Please contact an Administrator to update your permissions.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => navigate("/")}
                                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Return to Dashboard
                            </button>
                        </div>
                    </div>
                );
            }
        }
    }

    return <Outlet />;
};

export default ProtectedRoute;
