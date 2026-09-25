import React, { useEffect, useState } from "react";
import { getAllQueries, updateQuery } from "../../store/slices/query";
import { RootState } from "../../store";
import { useAppDispatch, useAppSelector } from "../../hooks/redux";
import { 
  Search, 
  Filter, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  MessageCircle,
  Calendar,
  User,
  Mail,
  Phone,
  Pencil,
  Briefcase,
  Clock,
  DollarSign,
  Send,
  CheckCircle2,
  ExternalLink
} from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";

interface Query {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  category: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

const QueryList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { loading, error, queries } = useAppSelector((state: RootState) => state.query);
  const token = useAppSelector((state: RootState) => state.auth.token);

  // Local state for search and filters
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Status Modal state
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
  const [modalStatus, setModalStatus] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [statusSuccessMessage, setStatusSuccessMessage] = useState<string | null>(null);

  // Allowed status values for filter
  const allowedStatuses = [
    { value: "new", label: "New" },
    { value: "in_progress", label: "In Progress" },
    { value: "resolved", label: "Resolved" },
    { value: "closed", label: "Closed" },
  ];

  // Filter and search queries
  const filteredQueries = React.useMemo(() => {
    if (!queries) return [];
    
    return queries.filter((query) => {
      const matchesSearch = searchInput === "" || 
        query.name?.toLowerCase().includes(searchInput.toLowerCase()) ||
        query.email?.toLowerCase().includes(searchInput.toLowerCase()) ||
        query.phone?.toLowerCase().includes(searchInput.toLowerCase()) ||
        query.message?.toLowerCase().includes(searchInput.toLowerCase());
      
      const matchesStatus = statusFilter === "" || query.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [queries, searchInput, statusFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredQueries.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedQueries = filteredQueries.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    if (token) {
      dispatch(getAllQueries(token) as any);
    }
  }, [dispatch, token]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchInput, statusFilter]);

  const handleResetFilters = () => {
    setSearchInput("");
    setStatusFilter("");
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
      new: { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-800 dark:text-blue-300", label: "New" },
      in_progress: { bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-800 dark:text-amber-300", label: "In Progress" },
      resolved: { bg: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-800 dark:text-emerald-300", label: "Resolved" },
      closed: { bg: "bg-gray-100 dark:bg-gray-800", text: "text-gray-800 dark:text-gray-300", label: "Closed" },
    };
    const key = (status || "").toLowerCase();
    const config = statusConfig[key] || statusConfig.new;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const generatePageNumbers = () => {
    const pages = [];
    const maxPages = 5;
    const start = Math.max(1, currentPage - Math.floor(maxPages / 2));
    const end = Math.min(totalPages, start + maxPages - 1);

    if (start > 1) pages.push(1, "...");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages) pages.push("...", totalPages);

    return pages;
  };

  // Open modal for viewing full consultation details
  const handleViewDetails = (query: Query) => {
    setSelectedQuery(query);
    setModalStatus(query.status);
    setViewModalOpen(true);
    setModalError(null);
    setStatusSuccessMessage(null);
  };

  // Open modal for editing status only
  const handleEditStatus = (query: Query) => {
    setSelectedQuery(query);
    setModalStatus(query.status);
    setStatusModalOpen(true);
    setModalError(null);
    setStatusSuccessMessage(null);
  };

  // Handle status update
  const handleUpdateStatus = async () => {
    if (!selectedQuery || !token) return;
    setModalLoading(true);
    setModalError(null);
    setStatusSuccessMessage(null);
    try {
      await dispatch(
        updateQuery({
          queryId: selectedQuery._id,
          queryData: { status: modalStatus },
          token,
        }) as any
      ).unwrap();
      
      // Update local selected query reference
      setSelectedQuery((prev) => prev ? { ...prev, status: modalStatus } : null);
      setStatusSuccessMessage("Status updated successfully!");
      
      setTimeout(() => {
        setStatusModalOpen(false);
        setStatusSuccessMessage(null);
      }, 700);
    } catch (err: any) {
      setModalError(err?.message || "Failed to update status");
    } finally {
      setModalLoading(false);
    }
  };

  // Helper to parse multiline message into key-value pairs
  const parseConsultationMessage = (rawMessage: string) => {
    if (!rawMessage) return { lines: [], isStructured: false };
    
    const lines = rawMessage.split('\n').map(l => l.trim()).filter(Boolean);
    const details: Record<string, string> = {};
    const unparsed: string[] = [];

    lines.forEach((line) => {
      if (line.startsWith('Service Requested:')) {
        details.service = line.replace('Service Requested:', '').trim();
      } else if (line.startsWith('Company:')) {
        details.company = line.replace('Company:', '').trim();
      } else if (line.startsWith('Estimated Deal/Portfolio Size:')) {
        details.dealSize = line.replace('Estimated Deal/Portfolio Size:', '').trim();
      } else if (line.startsWith('Preferred Date/Time:')) {
        details.preferredDate = line.replace('Preferred Date/Time:', '').trim();
      } else if (line.startsWith('Requirements / Notes:')) {
        details.notes = line.replace('Requirements / Notes:', '').trim();
      } else {
        unparsed.push(line);
      }
    });

    const isStructured = Object.keys(details).length > 0;
    return { details, unparsed, isStructured, raw: rawMessage };
  };

  return (
    <div>
      <PageMeta
        title="Consultations & Queries | Admin Dashboard"
        description="Manage consultation requests and customer inquiries"
      />
      <PageBreadcrumb pageTitle="Consultations & Inquiries" />
      
      <div className="min-h-screen rounded-2xl border border-gray-200 bg-white px-5 py-7 dark:border-gray-800 dark:bg-white/[0.03] xl:px-10 xl:py-12">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
              Consultations & Customer Inquiries
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Review and manage incoming consultation bookings and advisory inquiries.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              Total Requests: {filteredQueries.length}
            </span>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-gray-50 dark:bg-gray-900/60 p-4 rounded-xl border border-gray-200 dark:border-gray-800 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by client name, email, phone, or service notes..."
                className="pl-10 pr-4 py-2 text-sm w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white outline-none"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 text-sm rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white outline-none"
              >
                <option value="">All Statuses</option>
                {allowedStatuses.map(status => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </div>

            {/* Items per page */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">Show:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="border border-gray-300 text-sm rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            <button
              onClick={handleResetFilters}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="w-9 h-9 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto dark:bg-gray-900 dark:border-gray-800">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead className="bg-gray-50/80 dark:bg-gray-800/60">
              <tr>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  #
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    Client Name
                  </div>
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    Contact Info
                  </div>
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5" />
                    Consultation Summary
                  </div>
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  Status
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Submitted At
                  </div>
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider dark:text-gray-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100 dark:bg-gray-900 dark:divide-gray-800/80">
              {paginatedQueries.length === 0 && !loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <MessageCircle className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                      <p className="text-sm font-medium">
                        {filteredQueries.length === 0 && queries && queries.length > 0 
                          ? "No consultations match your search criteria."
                          : "No consultation requests found yet."
                        }
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedQueries.map((query, idx) => {
                  const { details, isStructured, unparsed } = parseConsultationMessage(query.message);
                  return (
                    <tr
                      key={query._id}
                      className="hover:bg-gray-50/80 dark:hover:bg-gray-800/50 transition-colors group cursor-pointer"
                      onClick={() => handleViewDetails(query)}
                    >
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400 font-medium">
                        {startIndex + idx + 1}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-gray-900 dark:text-white">
                          {query.name}
                        </div>
                        {details?.company && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                            <Briefcase className="w-3 h-3" />
                            {details.company}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="text-xs font-medium text-gray-800 dark:text-gray-200">
                          {query.email}
                        </div>
                        <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                          {query.phone}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs max-w-sm">
                        {isStructured && details?.service ? (
                          <div className="space-y-1">
                            <div className="font-semibold text-gray-900 dark:text-gray-100">
                              {details.service}
                            </div>
                            {details.dealSize && (
                              <div className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <DollarSign className="w-3 h-3 text-emerald-500" />
                                {details.dealSize}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="truncate text-gray-700 dark:text-gray-300" title={query.message}>
                            {query.message}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs">
                        {getStatusBadge(query.status)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
                        {query.createdAt ? new Date(query.createdAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : ""}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-right text-xs font-medium" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end items-center space-x-2">
                          <button
                            title="View Full Consultation Details"
                            className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400 dark:hover:bg-indigo-900/50 transition-colors"
                            onClick={() => handleViewDetails(query)}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            title="Quick Status Edit"
                            className="p-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
                            onClick={() => handleEditStatus(query)}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Showing <span className="font-semibold text-gray-900 dark:text-white">{startIndex + 1}</span> to{" "}
              <span className="font-semibold text-gray-900 dark:text-white">{Math.min(startIndex + itemsPerPage, filteredQueries.length)}</span> of{" "}
              <span className="font-semibold text-gray-900 dark:text-white">{filteredQueries.length}</span> results
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-gray-300 dark:border-gray-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {generatePageNumbers().map((page, idx) =>
                typeof page === "number" ? (
                  <button
                    key={idx}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      currentPage === page
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "bg-gray-100 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {page}
                  </button>
                ) : (
                  <span
                    key={idx}
                    className="px-2 text-xs text-gray-400 dark:text-gray-600"
                  >
                    {page}
                  </span>
                )
              )}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-gray-300 dark:border-gray-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* VIEW FULL DETAILS MODAL */}
      {viewModalOpen && selectedQuery && (() => {
        const { details, unparsed, isStructured, raw } = parseConsultationMessage(selectedQuery.message);
        const cleanPhone = selectedQuery.phone.replace(/[^0-9]/g, '');

        return (
          <div className="fixed inset-0 z-[1000001] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
              
              {/* Modal Header */}
              <div className="p-6 bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white relative flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 inline-block mb-2">
                    Consultation Request Details
                  </span>
                  <h3 className="text-xl font-bold text-white">
                    {selectedQuery.name}
                  </h3>
                  <p className="text-xs text-indigo-200 mt-0.5">
                    Received on {new Date(selectedQuery.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => setViewModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-sm">
                
                {/* Client Contact Details Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200/80 dark:border-gray-700">
                  <div>
                    <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block mb-1">
                      Email Address:
                    </span>
                    <a
                      href={`mailto:${selectedQuery.email}`}
                      className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1.5 text-xs"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      {selectedQuery.email}
                    </a>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block mb-1">
                      Phone Number:
                    </span>
                    <div className="flex items-center gap-3">
                      <a
                        href={`tel:${selectedQuery.phone}`}
                        className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1.5 text-xs"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        {selectedQuery.phone}
                      </a>
                      {cleanPhone && (
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200 text-[10px] font-bold transition-colors"
                        >
                          WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Structured Consultation Fields */}
                {isStructured ? (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Advisory Request Overview
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {details.service && (
                        <div className="p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sm:col-span-2">
                          <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block">
                            Advisory Service Domain
                          </span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white mt-0.5 block">
                            {details.service}
                          </span>
                        </div>
                      )}

                      {details.company && (
                        <div className="p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                          <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block">
                            Company / Organization
                          </span>
                          <span className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5 block">
                            {details.company}
                          </span>
                        </div>
                      )}

                      {details.dealSize && (
                        <div className="p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                          <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block">
                            Estimated Deal / Portfolio Size
                          </span>
                          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                            {details.dealSize}
                          </span>
                        </div>
                      )}

                      {details.preferredDate && (
                        <div className="p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sm:col-span-2">
                          <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block">
                            Preferred Timing / Slot
                          </span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white mt-0.5 block">
                            {details.preferredDate}
                          </span>
                        </div>
                      )}
                    </div>

                    {details.notes && (
                      <div className="p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                        <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block mb-1">
                          Requirements / Notes
                        </span>
                        <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                          {details.notes}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                    <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                      Client Message:
                    </span>
                    <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">
                      {raw}
                    </p>
                  </div>
                )}

                {/* Status Update Block */}
                <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                      Update Lead Status
                    </span>
                    <div>{getStatusBadge(selectedQuery.status)}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    <select
                      value={modalStatus}
                      onChange={(e) => setModalStatus(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs font-medium border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none"
                    >
                      {allowedStatuses.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleUpdateStatus}
                      disabled={modalLoading || modalStatus === selectedQuery.status}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      {modalLoading ? "Saving..." : "Save Status"}
                    </button>
                  </div>

                  {statusSuccessMessage && (
                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {statusSuccessMessage}
                    </div>
                  )}

                  {modalError && (
                    <div className="text-xs text-red-600 dark:text-red-400">
                      {modalError}
                    </div>
                  )}
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex justify-end">
                <button
                  onClick={() => setViewModalOpen(false)}
                  className="px-5 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* QUICK STATUS EDIT MODAL */}
      {statusModalOpen && selectedQuery && (
        <div className="fixed inset-0 z-[1000001] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 p-6 w-full max-w-sm relative">
            <button
              onClick={() => setStatusModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              ✕
            </button>

            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">
              Update Query Status
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Client: <strong className="text-gray-800 dark:text-gray-200">{selectedQuery.name}</strong>
            </p>

            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                New Status
              </label>
              <select
                value={modalStatus}
                onChange={(e) => setModalStatus(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {allowedStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            {statusSuccessMessage && (
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-3 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {statusSuccessMessage}
              </div>
            )}

            {modalError && (
              <div className="text-red-600 dark:text-red-400 mb-3 text-xs">{modalError}</div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={() => setStatusModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                disabled={modalLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStatus}
                className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-xs"
                disabled={modalLoading}
              >
                {modalLoading ? "Saving..." : "Update Status"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default QueryList;