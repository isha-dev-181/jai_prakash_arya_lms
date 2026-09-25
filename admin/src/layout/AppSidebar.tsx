import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";

// Assume these icons are imported from an icon library
import {
  BoxCubeIcon,
  CalenderIcon,
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  ListIcon,
  PageIcon,
  PieChartIcon,
  PlugInIcon,
  TableIcon,
  UserCircleIcon,
  TaskIcon,
  VideoIcon,
} from "../icons";
import { useSidebar } from "../context/SidebarContext";
import SidebarWidget from "./SidebarWidget";
import { Files, Tag, UserCircle2Icon, Bell, MessageCircle, Bot, Users } from "lucide-react";

import { roleService } from "../services/roleService";

type NavSubItem = {
  name: string;
  path: string;
  pro?: boolean;
  new?: boolean;
  subItems?: NavSubItem[];
};

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: NavSubItem[];
  permKey?: string;
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    path: "/",
    permKey: "dashboard",
  },

  {
    icon: <ListIcon />,
    name: "Courses",
    path: "/courses/all/courses",
    permKey: "courses",
  },

  {
    icon: <BoxCubeIcon />,
    name: "Categories",
    path: "/categories",
    permKey: "categories",
  },
  {
    icon: <PageIcon />,
    name: "Banner",
    path: "/banner",
    permKey: "banner",
  },
  {
    icon: <CalenderIcon />,
    name: "Events",
    path: "/events",
    permKey: "events",
  },
  {
    icon: <UserCircleIcon />,
    name: "Jobs",
    path: "/jobs",
    permKey: "jobs",
  },
  {
    icon: <PageIcon />,
    name: "Leads",
    path: "/leads",
    permKey: "leads",
  },
  {
    icon: <Users className="w-5 h-5" />,
    name: "Users & Roles",
    permKey: "users",
    subItems: [
      { name: "User Accounts", path: "/users" },
      { name: "Roles & Permissions", path: "/roles" },
    ],
  },
  {
    icon: <PageIcon />,
    name: "News",
    path: "/news",
    permKey: "news",
  },

  {
    icon: <PageIcon />,
    name: "Forums",
    path: "/forum",
    permKey: "forum",
  },
  {
    icon: <UserCircleIcon />,
    name: "Students",
    path: "/students/all",
    permKey: "students",
  },
  {
    icon: <UserCircleIcon />,
    name: "Add Reporter",
    path: "/reporters/add",
    permKey: "reporters",
  },
  {
    icon: <TableIcon />,
    name: "Assignment Submissions",
    path: "/assignments/submissions",
    permKey: "assignments",
  },
  {
    icon: <UserCircle2Icon />,
    name: "Consultations & Queries",
    path: "/queries/all",
    permKey: "queries",
  },
  {
    icon: <TableIcon />,
    name: "Support Requests",
    path: "/requests",
    permKey: "requests",
  },
  {
    icon: <MessageCircle />,
    name: "Chat",
    path: "/chat",
    permKey: "chat",
  },
  {
    icon: <Tag />,
    name: "Coupons",
    path: "/coupons/all",
    permKey: "coupons",
  },
  {
    icon: <TableIcon />,
    name: "Device Approvals",
    path: "/device-approvals",
    permKey: "device_approvals",
  },
  {
    icon: <MessageCircle />,
    name: "Testimonials",
    path: "/testimonials",
    permKey: "testimonials",
  },
  {
    icon: <Bot />,
    name: "AI Tool",
    path: "/ai-tool",
    permKey: "ai_tool",
  },
  {
    icon: <PieChartIcon />,
    name: "Leaderboard Settings",
    path: "/leaderboard-setting",
    permKey: "leaderboard",
  },
  {
    icon: <PageIcon />,
    name: "Security",
    permKey: "security",
    subItems: [
      { name: "Incidents", path: "/security/incidents" },
    ],
  },
  {
    icon: <TableIcon />,
    name: "Sales Analytics",
    permKey: "sales_analytics",
    subItems: [
      { name: "User", path: "/sales/user" },
      { name: "Course", path: "/sales/course" },
      { name: "Bundle", path: "/sales/bundle" },
    ],
  },
  {
    icon: <Bell />,
    name: "Notifications",
    permKey: "notifications",
    subItems: [
      { name: "Send Notifications", path: "/send-notification" },
      { name: "Notification History", path: "/notification-history" },
    ],
  },
  {
    icon: <PieChartIcon />,
    name: "Certifications",
    permKey: "certifications",
    subItems: [
      {
        name: "All Templates",
        path: "/certificates-template/all",
      },
      { name: "Add Template", path: "/certificates-template/add" },
    ],
  },
  {
    icon: <VideoIcon />,
    name: "Live Classes",
    path: "/live-classes",
    permKey: "live_classes",
  },
];

const othersItems: NavItem[] = [
  // {
  //   icon: <PlugInIcon />,
  //   name: "Settings",
  //   subItems: [
  //     { name: "Profile Settings", path: "/settings/profile" },
  //     { name: "Account Settings", path: "/settings/account" },
  //   ],
  // },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();

  const [userRole, setUserRole] = useState<string | null>(() => {
    try {
      let role = localStorage.getItem("role");
      if (!role) {
        const userStr = localStorage.getItem("user");
        if (userStr) {
          try {
            const parsed = JSON.parse(userStr);
            role = parsed?.role;
          } catch (e) {
            // ignore parse error
          }
        }
      }
      return role ? String(role).trim() : null;
    } catch (e) {
      return null;
    }
  });

  const [rolePermissions, setRolePermissions] = useState<Record<string, { read: boolean }> | null>(null);

  useEffect(() => {
    const fetchRolePermissions = async () => {
      if (!userRole || userRole === "admin" || userRole === "super_admin") {
        setRolePermissions(null);
        return;
      }
      try {
        const res = await roleService.getRoles();
        if (res.success && res.data) {
          const found = res.data.find(
            (r) => r.key === userRole || r.name.toLowerCase() === userRole.toLowerCase()
          );
          if (found && found.permissions) {
            setRolePermissions(found.permissions);
          }
        }
      } catch (err) {
        console.error("Failed to load role permissions for sidebar:", err);
      }
    };

    fetchRolePermissions();
  }, [userRole]);

  const [openSubmenu, setOpenSubmenu] = useState<string[]>([]);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  // Function to check if any subitem is active recursively
  const hasActiveSubItem = useCallback(
    (subItems: NavSubItem[]): boolean => {
      return subItems.some((subItem) => {
        if (isActive(subItem.path)) return true;
        if (subItem.subItems) return hasActiveSubItem(subItem.subItems);
        return false;
      });
    },
    [isActive]
  );

  // Auto-expand menus based on active route
  useEffect(() => {
    const activeMenus: string[] = [];

    const checkMenuItems = (items: NavItem[], prefix: string) => {
      items.forEach((nav, index) => {
        const menuKey = `${prefix}-${index}`;
        if (nav.subItems && hasActiveSubItem(nav.subItems)) {
          activeMenus.push(menuKey);

          // Check for nested submenus
          nav.subItems.forEach((subItem, subIndex) => {
            const subMenuKey = `${menuKey}-${subIndex}`;
            if (subItem.subItems && hasActiveSubItem(subItem.subItems)) {
              activeMenus.push(subMenuKey);
            }
          });
        }
      });
    };

    checkMenuItems(navItems, "main");

    setOpenSubmenu(activeMenus);
  }, [location, hasActiveSubItem]);

  // Update submenu heights when they open
  useEffect(() => {
    openSubmenu.forEach((key) => {
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    });
  }, [openSubmenu]);

  const handleSubmenuToggle = (menuKey: string) => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (prevOpenSubmenu.includes(menuKey)) {
        return prevOpenSubmenu.filter((key) => key !== menuKey);
      }
      return [...prevOpenSubmenu, menuKey];
    });
  };

  // Recursive function to render subitems
  const renderSubItems = (
    subItems: NavSubItem[],
    parentKey: string,
    level: number = 1
  ) => {
    return subItems.map((subItem, index) => {
      const subMenuKey = `${parentKey}-${index}`;
      const marginLeft = level === 1 ? "ml-9" : `ml-${9 + (level - 1) * 4}`;

      return (
        <li key={subItem.name}>
          {subItem.subItems ? (
            <>
              <button
                onClick={() => handleSubmenuToggle(subMenuKey)}
                className={`menu-dropdown-item cursor-pointer w-full text-left ${openSubmenu.includes(subMenuKey) ||
                  hasActiveSubItem(subItem.subItems || [])
                  ? "menu-dropdown-item-active"
                  : "menu-dropdown-item-inactive"
                  }`}
              >
                <span className="flex sm:flex-row items-center sm:items-center justify-between gap-4 w-full">
                  <span>{subItem.name}</span>
                  <span className="flex items-center gap-1">
                    {subItem.new && (
                      <span
                        className={`menu-dropdown-badge ${openSubmenu.includes(subMenuKey) ||
                          hasActiveSubItem(subItem.subItems || [])
                          ? "menu-dropdown-badge-active"
                          : "menu-dropdown-badge-inactive"
                          }`}
                      >
                        new
                      </span>
                    )}
                    {subItem.pro && (
                      <span
                        className={`menu-dropdown-badge ${openSubmenu.includes(subMenuKey) ||
                          hasActiveSubItem(subItem.subItems || [])
                          ? "menu-dropdown-badge-active"
                          : "menu-dropdown-badge-inactive"
                          }`}
                      >
                        pro
                      </span>
                    )}
                    <ChevronDownIcon
                      className={`w-4 h-4 transition-transform duration-200 ${openSubmenu.includes(subMenuKey) ? "rotate-180" : ""
                        }`}
                    />
                  </span>
                </span>
              </button>
              <div
                ref={(el) => {
                  subMenuRefs.current[subMenuKey] = el;
                }}
                className="overflow-hidden transition-all duration-300"
                style={{
                  height: openSubmenu.includes(subMenuKey)
                    ? `${subMenuHeight[subMenuKey]}px`
                    : "0px",
                }}
              >
                <ul className={`mt-2 space-y-1.5 bg-black/25 rounded-xl p-2 border border-white/10 ${marginLeft}`}>
                  {renderSubItems(subItem.subItems, subMenuKey, level + 1)}
                </ul>
              </div>
            </>
          ) : (
            <Link
              to={subItem.path}
              className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive(subItem.path)
                  ? "bg-white/20 text-white font-bold shadow-sm border border-white/20"
                  : "text-blue-100/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-[13px] sm:text-sm">{subItem.name}</span>
              <span className="flex items-center gap-1 ml-auto">
                {subItem.new && (
                  <span className="block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase bg-blue-500/40 text-blue-100 border border-blue-400/40">
                    new
                  </span>
                )}
                {subItem.pro && (
                  <span className="block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-500/40 text-amber-100 border border-amber-400/40">
                    pro
                  </span>
                )}
              </span>
            </Link>
          )}
        </li>
      );
    });
  };

  const renderMenuItems = (items: NavItem[], menuType: "main" | "others") => (
    <ul className="flex flex-col gap-2">
      {items.map((nav, index) => {
        const menuKey = `${menuType}-${index}`;
        const isItemActive = openSubmenu.includes(menuKey) || hasActiveSubItem(nav.subItems || []) || (nav.path ? isActive(nav.path) : false);

        return (
          <li key={nav.name}>
            {nav.subItems ? (
              <button
                onClick={() => handleSubmenuToggle(menuKey)}
                className={`flex items-center w-full gap-3.5 px-3.5 py-3 font-semibold rounded-xl text-sm transition-all duration-200 cursor-pointer group ${
                  isItemActive
                    ? "bg-white/20 text-white font-bold shadow-sm border border-white/20"
                    : "text-blue-100/90 hover:bg-white/10 hover:text-white"
                } ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "lg:justify-start"
                }`}
              >
                <span
                  className={`w-5 h-5 shrink-0 transition-colors ${
                    isItemActive
                      ? "text-blue-300"
                      : "text-blue-200/80 group-hover:text-white"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="text-[14px] sm:text-[15px] font-semibold tracking-wide text-left">{nav.name}</span>
                )}
                {(isExpanded || isHovered || isMobileOpen) && (
                  <ChevronDownIcon
                    className={`ml-auto w-4.5 h-4.5 transition-transform duration-200 ${
                      openSubmenu.includes(menuKey)
                        ? "rotate-180 text-blue-300"
                        : "text-blue-300/70 group-hover:text-white"
                    }`}
                  />
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  to={nav.path}
                  className={`flex items-center w-full gap-3.5 px-3.5 py-3 font-semibold rounded-xl text-sm transition-all duration-200 group ${
                    isActive(nav.path)
                      ? "bg-white/20 text-white font-bold shadow-sm border border-white/20"
                      : "text-blue-100/90 hover:bg-white/10 hover:text-white"
                  } ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "lg:justify-start"
                  }`}
                >
                  <span
                    className={`w-5 h-5 shrink-0 transition-colors ${
                      isActive(nav.path)
                        ? "text-blue-300"
                        : "text-blue-200/80 group-hover:text-white"
                    }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="text-[14px] sm:text-[15px] font-semibold tracking-wide">{nav.name}</span>
                  )}
                </Link>
              )
            )}
            {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
              <div
                ref={(el) => {
                  subMenuRefs.current[menuKey] = el;
                }}
                className="overflow-hidden transition-all duration-300"
                style={{
                  height: openSubmenu.includes(menuKey)
                    ? `${subMenuHeight[menuKey]}px`
                    : "0px",
                }}
              >
                <ul className="mt-2 space-y-1 ml-4 pl-3.5 border-l-2 border-blue-400/25">
                  {renderSubItems(nav.subItems, menuKey)}
                </ul>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  const filteredNavItems = navItems.filter((nav) => {
    if (!userRole || userRole === "admin" || userRole === "super_admin") {
      return true;
    }
    if (!rolePermissions) {
      return true;
    }
    if (!nav.permKey) return true;
    const perm = rolePermissions[nav.permKey];
    return Boolean(perm?.read);
  });

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-4 left-0 bg-gradient-to-b from-[#001738] via-[#00224d] to-[#001433] text-white h-screen transition-all duration-300 ease-in-out z-50 border-r border-blue-900/40 shadow-2xl
        ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-5 sm:py-6 flex items-center justify-center border-b border-blue-800/40 px-2 ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-center"
        }`}
      >
        <Link to="/" className="flex items-center justify-center w-full">
          {isExpanded || isHovered || isMobileOpen ? (
            <img
              className="h-20 sm:h-24 w-auto max-w-[250px] object-contain drop-shadow-xl filter brightness-110"
              src="/logo/divyam_logo.png"
              alt="Divyam Fincap Services"
            />
          ) : (
            <img
              className="h-10 w-10 object-contain drop-shadow-lg filter brightness-110"
              src="/logo/divyam_logo.png"
              alt="Divyam Fincap Services"
            />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar pt-5">
        <nav className="mb-8">
          <div className="flex flex-col gap-6">
            <div>
              <h2
                className={`mb-3.5 text-xs font-bold tracking-[0.15em] uppercase flex items-center leading-[20px] text-blue-200/90 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start px-2"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "MENU"
                ) : (
                  <HorizontaLDots className="size-5 text-blue-300/60" />
                )}
              </h2>
              {renderMenuItems(filteredNavItems, "main")}
            </div>
            {userRole !== "news_editor" && othersItems.length > 0 && (
              <div className="pt-4 border-t border-blue-800/40">
                <h2
                  className={`mb-3.5 text-xs font-bold tracking-[0.15em] uppercase flex items-center leading-[20px] text-blue-200/90 ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "justify-start px-2"
                  }`}
                >
                  {isExpanded || isHovered || isMobileOpen ? (
                    "OTHERS"
                  ) : (
                    <HorizontaLDots className="size-5 text-blue-300/60" />
                  )}
                </h2>
                {renderMenuItems(othersItems, "others")}
              </div>
            )}
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
