import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  FolderTree,
  SlidersHorizontal,
  CalendarDays,
  Briefcase,
  UserCheck,
  Users,
  Newspaper,
  MessagesSquare,
  GraduationCap,
  // UserPlus,
  FileCheck2,
  HelpCircle,
  LifeBuoy,
  MessageSquareText,
  Ticket,
  Smartphone,
  Quote,
  Bot,
  Trophy,
  ShieldAlert,
  TrendingUp,
  Bell,
  Award,
  Video,
  ChevronDown,
  MoreHorizontal,
  Search,
  X,
} from "lucide-react";
import { useSidebar } from "../context/SidebarContext";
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

const iconClass = "w-[18px] h-[18px] shrink-0";
const iconStroke = 1.8;

const navItems: NavItem[] = [
  {
    icon: <LayoutDashboard className={iconClass} strokeWidth={iconStroke} />,
    name: "Dashboard",
    path: "/",
    permKey: "dashboard",
  },
  {
    icon: <BookOpen className={iconClass} strokeWidth={iconStroke} />,
    name: "Courses",
    path: "/courses/all/courses",
    permKey: "courses",
  },
  {
    icon: <FolderTree className={iconClass} strokeWidth={iconStroke} />,
    name: "Categories",
    path: "/categories",
    permKey: "categories",
  },
  {
    icon: <SlidersHorizontal className={iconClass} strokeWidth={iconStroke} />,
    name: "Banner",
    path: "/banner",
    permKey: "banner",
  },
  {
    icon: <CalendarDays className={iconClass} strokeWidth={iconStroke} />,
    name: "Events",
    path: "/events",
    permKey: "events",
  },
  {
    icon: <Briefcase className={iconClass} strokeWidth={iconStroke} />,
    name: "Jobs",
    path: "/jobs",
    permKey: "jobs",
  },
  {
    icon: <UserCheck className={iconClass} strokeWidth={iconStroke} />,
    name: "Leads",
    path: "/leads",
    permKey: "leads",
  },
  {
    icon: <Users className={iconClass} strokeWidth={iconStroke} />,
    name: "Users & Roles",
    permKey: "users",
    subItems: [
      { name: "User Accounts", path: "/users" },
      { name: "Roles & Permissions", path: "/roles" },
    ],
  },
  {
    icon: <Newspaper className={iconClass} strokeWidth={iconStroke} />,
    name: "Blogs",
    path: "/news",
    permKey: "news",
  },
  {
    icon: <MessagesSquare className={iconClass} strokeWidth={iconStroke} />,
    name: "Forums",
    path: "/forum",
    permKey: "forum",
  },
  {
    icon: <GraduationCap className={iconClass} strokeWidth={iconStroke} />,
    name: "Students",
    path: "/students/all",
    permKey: "students",
  },
  // {
  //   icon: <UserPlus className={iconClass} strokeWidth={iconStroke} />,
  //   name: "Add Reporter",
  //   path: "/reporters/add",
  //   permKey: "reporters",
  // },
  {
    icon: <FileCheck2 className={iconClass} strokeWidth={iconStroke} />,
    name: "Assignment Submissions",
    path: "/assignments/submissions",
    permKey: "assignments",
  },
  {
    icon: <HelpCircle className={iconClass} strokeWidth={iconStroke} />,
    name: "Consultations & Queries",
    path: "/queries/all",
    permKey: "queries",
  },
  {
    icon: <LifeBuoy className={iconClass} strokeWidth={iconStroke} />,
    name: "Support Requests",
    path: "/requests",
    permKey: "requests",
  },
  {
    icon: <MessageSquareText className={iconClass} strokeWidth={iconStroke} />,
    name: "Chat",
    path: "/chat",
    permKey: "chat",
  },
  {
    icon: <Ticket className={iconClass} strokeWidth={iconStroke} />,
    name: "Coupons",
    path: "/coupons/all",
    permKey: "coupons",
  },
  {
    icon: <Smartphone className={iconClass} strokeWidth={iconStroke} />,
    name: "Device Approvals",
    path: "/device-approvals",
    permKey: "device_approvals",
  },
  {
    icon: <Quote className={iconClass} strokeWidth={iconStroke} />,
    name: "Testimonials",
    path: "/testimonials",
    permKey: "testimonials",
  },
  // {
  //   icon: <Bot className={iconClass} strokeWidth={iconStroke} />,
  //   name: "AI Tool",
  //   path: "/ai-tool",
  //   permKey: "ai_tool",
  // },
  {
    icon: <Trophy className={iconClass} strokeWidth={iconStroke} />,
    name: "Leaderboard Settings",
    path: "/leaderboard-setting",
    permKey: "leaderboard",
  },
  {
    icon: <ShieldAlert className={iconClass} strokeWidth={iconStroke} />,
    name: "Security",
    permKey: "security",
    subItems: [
      { name: "Incidents", path: "/security/incidents" },
    ],
  },
  {
    icon: <TrendingUp className={iconClass} strokeWidth={iconStroke} />,
    name: "Sales Analytics",
    permKey: "sales_analytics",
    subItems: [
      { name: "User", path: "/sales/user" },
      { name: "Course", path: "/sales/course" },
      { name: "Bundle", path: "/sales/bundle" },
    ],
  },
  {
    icon: <Bell className={iconClass} strokeWidth={iconStroke} />,
    name: "Notifications",
    permKey: "notifications",
    subItems: [
      { name: "Send Notifications", path: "/send-notification" },
      { name: "Notification History", path: "/notification-history" },
    ],
  },
  {
    icon: <Award className={iconClass} strokeWidth={iconStroke} />,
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
    icon: <Video className={iconClass} strokeWidth={iconStroke} />,
    name: "Live Classes",
    path: "/live-classes",
    permKey: "live_classes",
  },
];

const othersItems: NavItem[] = [];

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
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [searchQuery, setSearchQuery] = useState("");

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
  }, [location, hasActiveSubItem, searchQuery]);

  // Update submenu heights when they open or search results change
  useEffect(() => {
    openSubmenu.forEach((key) => {
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    });
  }, [openSubmenu, searchQuery]);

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

      return (
        <li key={subItem.name}>
          {subItem.subItems ? (
            <>
              <button
                onClick={() => handleSubmenuToggle(subMenuKey)}
                className={`flex items-center justify-between w-full rounded-lg px-3 py-2 text-[13px] transition-all duration-150 cursor-pointer ${
                  openSubmenu.includes(subMenuKey) || hasActiveSubItem(subItem.subItems || [])
                    ? "text-white font-semibold bg-white/15"
                    : "text-slate-300/80 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <span className="truncate">{subItem.name}</span>
                <span className="flex items-center gap-1">
                  {subItem.new && (
                    <span className="rounded-full px-1.5 py-0.2 text-[9px] font-bold uppercase bg-blue-500/30 text-blue-200 border border-blue-400/30">
                      new
                    </span>
                  )}
                  {subItem.pro && (
                    <span className="rounded-full px-1.5 py-0.2 text-[9px] font-bold uppercase bg-amber-500/30 text-amber-200 border border-amber-400/30">
                      pro
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openSubmenu.includes(subMenuKey) ? "rotate-180" : ""
                    }`}
                  />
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
                <ul className="mt-1 space-y-1 ml-3 pl-2.5 border-l border-blue-400/20">
                  {renderSubItems(subItem.subItems, subMenuKey, level + 1)}
                </ul>
              </div>
            </>
          ) : (
            <Link
              to={subItem.path}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-[13px] transition-all duration-150 ${
                isActive(subItem.path)
                  ? "bg-white text-[#001738] font-bold shadow-xs"
                  : "text-slate-300/80 hover:text-white hover:bg-white/[0.06] font-normal"
              }`}
            >
              <span className="truncate">{subItem.name}</span>
              <span className="flex items-center gap-1 ml-auto">
                {subItem.new && (
                  <span className="rounded-full px-1.5 py-0.2 text-[9px] font-bold uppercase bg-blue-500/30 text-blue-200 border border-blue-400/30">
                    new
                  </span>
                )}
                {subItem.pro && (
                  <span className="rounded-full px-1.5 py-0.2 text-[9px] font-bold uppercase bg-amber-500/30 text-amber-200 border border-amber-400/30">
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
    <ul className="flex flex-col gap-1.5">
      {items.map((nav, index) => {
        const menuKey = `${menuType}-${index}`;
        const isItemActive =
          openSubmenu.includes(menuKey) ||
          hasActiveSubItem(nav.subItems || []) ||
          (nav.path ? isActive(nav.path) : false);

        return (
          <li key={nav.name}>
            {nav.subItems ? (
              <button
                onClick={() => handleSubmenuToggle(menuKey)}
                className={`group flex items-center w-full gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all duration-150 cursor-pointer ${
                  isItemActive
                    ? "bg-white/15 text-white font-semibold border border-white/20 shadow-xs"
                    : "text-slate-300/85 hover:text-white hover:bg-white/[0.08] font-medium"
                } ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "lg:justify-start"
                }`}
              >
                <span
                  className={`w-6 h-6 flex items-center justify-center shrink-0 transition-colors ${
                    isItemActive
                      ? "text-blue-300"
                      : "text-slate-400 group-hover:text-blue-200"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="truncate tracking-[-0.01em] text-left">{nav.name}</span>
                )}
                {(isExpanded || isHovered || isMobileOpen) && (
                  <ChevronDown
                    className={`ml-auto w-4 h-4 shrink-0 transition-transform duration-200 ${
                      openSubmenu.includes(menuKey)
                        ? "rotate-180 text-blue-300"
                        : "text-slate-400 group-hover:text-white"
                    }`}
                  />
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  to={nav.path}
                  className={`group flex items-center w-full gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all duration-150 ${
                    isActive(nav.path)
                      ? "bg-white text-[#001738] font-bold shadow-md"
                      : "text-slate-300/85 hover:text-white hover:bg-white/[0.08] font-medium"
                  } ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "lg:justify-start"
                  }`}
                >
                  <span
                    className={`w-6 h-6 flex items-center justify-center shrink-0 transition-colors ${
                      isActive(nav.path)
                        ? "text-[#001738]"
                        : "text-slate-400 group-hover:text-blue-200"
                    }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="truncate tracking-[-0.01em]">{nav.name}</span>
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
                <ul className="mt-1.5 space-y-1 ml-4 pl-3 border-l-2 border-blue-400/20">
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

  const filterSubItemsByQuery = useCallback((subItems: NavSubItem[], query: string): NavSubItem[] => {
    return subItems.reduce<NavSubItem[]>((acc, subItem) => {
      const nameMatches = subItem.name.toLowerCase().includes(query);
      if (nameMatches) {
        acc.push(subItem);
      } else if (subItem.subItems) {
        const matchedChildren = filterSubItemsByQuery(subItem.subItems, query);
        if (matchedChildren.length > 0) {
          acc.push({ ...subItem, subItems: matchedChildren });
        }
      }
      return acc;
    }, []);
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchedNavItems = normalizedQuery
    ? filteredNavItems.reduce<NavItem[]>((acc, nav) => {
        if (nav.name.toLowerCase().includes(normalizedQuery)) {
          acc.push(nav);
        } else if (nav.subItems) {
          const matchedSubs = filterSubItemsByQuery(nav.subItems, normalizedQuery);
          if (matchedSubs.length > 0) {
            acc.push({ ...nav, subItems: matchedSubs });
          }
        }
        return acc;
      }, [])
    : filteredNavItems;

  // Auto-expand matching submenus while searching
  useEffect(() => {
    if (!normalizedQuery) return;
    const matchedMenus: string[] = [];
    searchedNavItems.forEach((nav, index) => {
      const menuKey = `main-${index}`;
      if (nav.subItems && nav.subItems.length > 0) {
        matchedMenus.push(menuKey);
        nav.subItems.forEach((sub, subIndex) => {
          if (sub.subItems && sub.subItems.length > 0) {
            matchedMenus.push(`${menuKey}-${subIndex}`);
          }
        });
      }
    });
    setOpenSubmenu(matchedMenus);
  }, [normalizedQuery]);

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-3 left-0 bg-gradient-to-b from-[#001738] via-[#00224d] to-[#001433] text-white h-screen transition-all duration-300 ease-in-out z-50 border-r border-blue-900/40 shadow-2xl
        ${isExpanded || isMobileOpen
          ? "w-[280px]"
          : isHovered
            ? "w-[280px]"
            : "w-[80px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Brand Logo */}
      <div
        className={`py-4 sm:py-5 flex items-center justify-center border-b border-blue-800/40 px-2 ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-center"
        }`}
      >
        <Link to="/" className="flex items-center justify-center w-full">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="bg-white rounded-2xl px-3.5 py-2 shadow-md flex items-center gap-2.5 w-full">
              <img
                className="h-11 w-11 shrink-0 object-contain"
                src="/jpa-logo.png"
                alt="Dr. Jai Prakash Arya"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-sm font-black text-[#0B315B] truncate">
                  Dr. Jai Prakash Arya
                </span>
                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#D6A63D]">
                  Learn. Grow. Lead.
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-1 shadow-sm flex items-center justify-center">
              <img
                className="h-8 w-8 object-contain"
                src="/jpa-logo.png"
                alt="Dr. Jai Prakash Arya"
              />
            </div>
          )}
        </Link>
      </div>

      {/* Sidebar Search */}
      <div className="pt-3 px-0.5">
        {isExpanded || isHovered || isMobileOpen ? (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search menu..."
              aria-label="Search sidebar menu"
              className="w-full rounded-xl bg-white/[0.08] border border-blue-400/20 pl-9 pr-8 py-2 text-[13px] text-white placeholder-slate-400 focus:outline-none focus:border-blue-400/60 focus:bg-white/[0.12] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex justify-center py-1" title="Search menu">
            <Search className="w-4 h-4 text-slate-400" />
          </div>
        )}
      </div>

      {/* Navigation list */}
      <div className="flex flex-col flex-1 overflow-y-auto duration-300 ease-linear no-scrollbar pt-4 pb-6">
        <nav className="mb-4">
          <div className="flex flex-col gap-5">
            <div>
              <h2
                className={`mb-2.5 text-[11px] font-bold tracking-[0.18em] uppercase flex items-center text-blue-300/70 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start px-2.5"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "MENU"
                ) : (
                  <MoreHorizontal className="w-4 h-4 text-blue-300/60" />
                )}
              </h2>
              {searchedNavItems.length > 0 ? (
                renderMenuItems(searchedNavItems, "main")
              ) : (
                (isExpanded || isHovered || isMobileOpen) && (
                  <p className="px-3 py-2 text-xs text-slate-400">
                    No matching menu items
                  </p>
                )
              )}
            </div>
            {userRole !== "news_editor" && othersItems.length > 0 && (
              <div className="pt-3 border-t border-blue-800/40">
                <h2
                  className={`mb-2.5 text-[11px] font-bold tracking-[0.18em] uppercase flex items-center text-blue-300/70 ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "justify-start px-2.5"
                  }`}
                >
                  {isExpanded || isHovered || isMobileOpen ? (
                    "OTHERS"
                  ) : (
                    <MoreHorizontal className="w-4 h-4 text-blue-300/60" />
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
