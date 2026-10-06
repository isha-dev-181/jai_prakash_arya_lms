import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/redux";
import { fetchOverview } from "../../store/slices/dashboard";
import {
  BookOpen,
  Users,
  MessageSquare,
  HelpCircle,
  TrendingUp,
  DollarSign,
  Calendar,
  IndianRupee,
  Eye,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { roleService } from '../../services/roleService';

const Home: React.FC = () => {
  const dispatch = useAppDispatch();
  const { overview, loading, error } = useAppSelector(
    (state) => state.dashboard
  );

  const navigate = useNavigate();

  const [userRole] = React.useState<string | null>(() => {
    try {
      return localStorage.getItem("role") || null;
    } catch {
      return null;
    }
  });

  const [perms, setPerms] = React.useState<{
    sales: boolean;
    tickets: boolean;
    courses: boolean;
    forums: boolean;
    students: boolean;
  }>({
    sales: true,
    tickets: true,
    courses: true,
    forums: true,
    students: true,
  });

  useEffect(() => {
    const loadDashboardPerms = async () => {
      if (!userRole || userRole === "admin" || userRole === "super_admin") {
        setPerms({ sales: true, tickets: true, courses: true, forums: true, students: true });
        return;
      }
      try {
        const res = await roleService.getRoles();
        if (res.success && res.data) {
          const found = res.data.find(
            (r) => r.key === userRole || r.name.toLowerCase() === userRole.toLowerCase()
          );
          if (found && found.permissions?.dashboard) {
            const d = found.permissions.dashboard as any;
            setPerms({
              sales: Boolean(d.sales),
              tickets: Boolean(d.tickets),
              courses: d.courses !== false,
              forums: d.forums !== false,
              students: d.students !== false,
            });
          }
        }
      } catch (e) {
        console.error("Failed to load dashboard permissions:", e);
      }
    };

    loadDashboardPerms();
  }, [userRole]);

  useEffect(() => {
    dispatch(fetchOverview());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <div className="flex items-center space-x-2 text-red-800">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">Error loading dashboard</span>
          </div>
          <p className="text-red-600 mt-2">{error}</p>
        </div>
      </div>
    );
  }

  if (!overview) return null;

  const { counts, latest } = overview;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'Inr',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-orange-100 text-orange-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return <Clock className="w-3 h-3" />;
      case "resolved":
        return <CheckCircle className="w-3 h-3" />;
      default:
        return <AlertCircle className="w-3 h-3" />;
    }
  };

  const visibleStatsCount = [
    perms.courses,
    perms.students,
    perms.tickets,
    perms.forums,
  ].filter(Boolean).length;

  const getStatsGridClass = () => {
    if (visibleStatsCount === 1) return "grid grid-cols-1 gap-6 mb-8";
    if (visibleStatsCount === 2) return "grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8";
    if (visibleStatsCount === 3) return "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8";
    return "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8";
  };

  const visibleActivitiesCount = [
    perms.courses,
    perms.tickets,
    perms.forums,
  ].filter(Boolean).length;

  const getActivitiesGridClass = () => {
    if (visibleActivitiesCount === 1) return "grid grid-cols-1 gap-6";
    if (visibleActivitiesCount === 2) return "grid grid-cols-1 md:grid-cols-2 gap-6";
    return "grid grid-cols-1 lg:grid-cols-3 gap-6";
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard Overview
          </h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Here's what's happening with your platform.
          </p>
        </div>

        {/* Stats Cards */}
        {visibleStatsCount > 0 && (
          <div className={getStatsGridClass()}>
          {perms.courses && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Courses
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {counts?.totalCourses}
                  </p>
                </div>
                <div className="bg-blue-100 p-3 rounded-lg">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
          )}

          {perms.students && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Students
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {counts?.totalStudents}
                  </p>
                </div>
                <div className="bg-green-100 p-3 rounded-lg">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
          )}

          {perms.tickets && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Support Tickets
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {counts?.totalSupportTickets}
                  </p>
                </div>
                <div className="bg-orange-100 p-3 rounded-lg">
                  <HelpCircle className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
          )}

          {perms.forums && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Forum Threads
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {counts?.totalForumThreads}
                  </p>
                </div>
                <div className="bg-purple-100 p-3 rounded-lg">
                  <MessageSquare className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
          )}
        </div>
        )}

        {/* Sales Overview */}
        {perms.sales && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Sales Overview
                </h3>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {counts?.todaySales}
                  </p>
                  <p className="text-sm text-gray-600">Today</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {counts?.thisMonthSales}
                  </p>
                  <p className="text-sm text-gray-600">This Month</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {counts?.thisYearSales}
                  </p>
                  <p className="text-sm text-gray-600">This Year</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {counts?.totalSales}
                  </p>
                  <p className="text-sm text-gray-600">All Time</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#001738] via-[#00224d] to-[#001433] border border-blue-900/40 rounded-xl shadow-md p-6 text-white">
              <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-lg font-semibold text-white">Platform Revenue</h3>
                <span className="p-2 rounded-lg bg-white/10 text-blue-300">
                  <IndianRupee className="w-5 h-5" />
                </span>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-white tracking-tight">
                  {formatCurrency(counts?.platformIncome)}
                </p>
                <p className="text-blue-200/80 text-sm mt-1">
                  Total Revenue Generated
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Recent Activities */}
        {visibleActivitiesCount > 0 && (
          <div className={getActivitiesGridClass()}>
          {/* Latest Courses */}
          {perms.courses && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Latest Courses
                </h3>
                <Eye className="w-5 h-5 text-gray-400" />
              </div>
              <div className="space-y-4">
                {latest?.courses?.slice(0, 3).map((course) => (
                  <div key={course._id} className="flex items-start space-x-3">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-12 h-12 rounded-lg object-cover"
                      onError={(e) => {
                        e.currentTarget.src =
                          "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4IiByeD0iOCIgZmlsbD0iI0Y3RjhGQSIvPgo8cGF0aCBkPSJNMjQgMTZWMzJNMzIgMjRIMTYiIHN0cm9rZT0iIzlDQTNBRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPC9zdmc+";
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {course.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(course.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={()=>navigate('/courses/all/courses')}
                className="w-full mt-4 flex items-center justify-center space-x-2 text-sm text-blue-600 hover:text-blue-700 py-2">
                <span>View All Courses</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Support Tickets */}
          {perms.tickets && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Recent Tickets
                </h3>
                <HelpCircle className="w-5 h-5 text-gray-400" />
              </div>
              <div className="space-y-4">
                {latest?.supportTickets?.slice(0, 3).map((ticket) => (
                  <div
                    key={ticket?._id}
                    className="border-l-4 border-blue-500 pl-4"
                  >
                    <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4 mb-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {ticket?.subject?.substring(0, 30)}...
                      </p>
                      <span
                        className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          ticket?.status
                        )}`}
                      >
                        {getStatusIcon(ticket?.status)}
                        <span className="capitalize">{ticket?.status}</span>
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {ticket?.userId?.fullName}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatDate(ticket?.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
              <button 
                onClick={()=>navigate('/requests')}
                className="w-full mt-4 flex items-center justify-center space-x-2 text-sm text-blue-600 hover:text-blue-700 py-2">
                <span>View All Tickets</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Forum Activity */}
          {perms.forums && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex sm:flex-row items-center sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Forum Activity
                </h3>
                <MessageSquare className="w-5 h-5 text-gray-400" />
              </div>
              <div className="space-y-4">
                {latest?.forumThreads?.slice(0, 3)?.map((thread) => (
                  <div key={thread._id} className="space-y-2">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-medium text-purple-600">
                          {thread?.createdBy?.fullName.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {thread.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {thread?.createdBy?.fullName}
                        </p>
                        {thread?.courseId && (
                          <p className="text-xs text-gray-400 truncate">
                            in {thread?.courseId?.title}
                          </p>
                        )}
                        <p className="text-xs text-gray-400">
                          {formatDate(thread.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
};

export default Home;
