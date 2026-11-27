import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/redux";
import {
  bulkEnrollStudents,
  type BulkEnrollResponse,
  type BulkImportRowResult,
} from "../../store/slices/students";
import { fetchCourses } from "../../store/slices/course";
import { isAxiosError } from "axios";
import axiosInstance from "../../services/axiosConfig";
import { X, Download } from "lucide-react";

const TEMPLATE_FILENAME = "student-bulk-import-template.xlsx";

async function messageFromErrorBlob(blob: Blob): Promise<string> {
  try {
    const text = await blob.text();
    const json = JSON.parse(text) as { message?: string };
    return json.message || text || "Failed to download template.";
  } catch {
    return "Failed to download template.";
  }
}

function saveBlobAsFile(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

interface EnrollStudentPopupProps {
  open: boolean;
  onClose: () => void;
  studentId?: string;
}

const FORMAT_COLUMNS = [
  { name: "Name", required: true, note: "Or use column header Full Name" },
  { name: "Email", required: true, note: "" },
  { name: "Phone No", required: false, note: "Phone or Phone No; +91 prefix is allowed" },
  { name: "Password", required: false, note: "Random password if left blank" },
  { name: "Purchase Date", required: false, note: "YYYY-MM-DD" },
  { name: "Expiring On", required: false, note: "Also Expiry Date / Expiration Date" },
];

const BulkUploadPopup: React.FC<EnrollStudentPopupProps> = ({
  open,
  onClose,
}) => {
  const dispatch = useAppDispatch<any>();
  const { loading } = useAppSelector((state: any) => state.students);
  const courseState = useAppSelector((state: any) => state.course);

  const [file, setFile] = useState<File | null>(null);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);

  const courses = courseState?.data?.courses || [];

  useEffect(() => {
    if (open) {
      dispatch(fetchCourses({ limit: 1000 }));
      setFile(null);
      setSelectedCourse("");
      setSubmitted(false);
      setLocalError(null);
      setDownloadError(null);
      setSuccessMessage(null);
    }
  }, [open, dispatch]);

  const downloadStaticTemplate = async (): Promise<boolean> => {
    const staticUrl = `${import.meta.env.BASE_URL}${TEMPLATE_FILENAME}`;
    const res = await fetch(staticUrl, { cache: "no-store" });
    if (!res.ok) return false;
    const blob = await res.blob();
    if (!blob.size) return false;
    saveBlobAsFile(blob, TEMPLATE_FILENAME);
    return true;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    } else {
      setFile(null);
    }
  };

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    setDownloadError(null);
    try {
      const response = await axiosInstance.get("/checkout/import-students/template", {
        responseType: "blob",
      });
      const blob = response.data as Blob;
      const contentType = String(response.headers["content-type"] || "");

      if (!(blob instanceof Blob) || blob.size === 0) {
        throw new Error("Template download returned an empty file.");
      }
      if (
        contentType.includes("application/json") ||
        contentType.includes("text/html")
      ) {
        throw new Error(await messageFromErrorBlob(blob));
      }

      saveBlobAsFile(blob, TEMPLATE_FILENAME);
    } catch (err: unknown) {
      const usedStatic = await downloadStaticTemplate();
      if (usedStatic) return;

      let message = "Failed to download template. Please try again.";
      if (isAxiosError(err) && err.response?.data instanceof Blob) {
        message = await messageFromErrorBlob(err.response.data);
      } else if (err instanceof Error && err.message) {
        message = err.message;
      }
      setDownloadError(message);
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const summarizeImportResults = (results: BulkImportRowResult[]) => {
    const successCount = results.filter((r) => r.success).length;
    const failCount = results.filter((r) => r.success === false).length;
    const skippedCount = results.filter((r) => r.skipped).length;
    const parts = [
      `${successCount} row(s) processed successfully`,
      failCount > 0 ? `${failCount} failed` : null,
      skippedCount > 0 ? `${skippedCount} skipped` : null,
    ].filter(Boolean);
    return parts.join(", ");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setLocalError(null);
    setSuccessMessage(null);
    if (!selectedCourse) {
      setLocalError("Please select a course.");
      return;
    }
    if (!file) {
      setLocalError("Please select an Excel file to upload.");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("courseId", selectedCourse);
      const result = await dispatch(bulkEnrollStudents(formData));
      if (result.meta.requestStatus === "fulfilled") {
        const payload = result.payload as BulkEnrollResponse;
        const summary =
          payload.results && payload.results.length > 0
            ? summarizeImportResults(payload.results)
            : payload.message || "Import completed.";
        setSuccessMessage(summary);
        setTimeout(() => {
          onClose();
          window.location.reload();
        }, 2000);
      } else {
        setLocalError(String(result.payload || "Bulk upload failed."));
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Bulk upload failed.";
      setLocalError(message);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity duration-300">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg relative transform transition-all duration-300 scale-100 animate-in zoom-in-90 max-h-[90vh] overflow-y-auto">
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100 transition-colors"
          onClick={onClose}
          disabled={loading}
          aria-label="Close popup"
        >
          <X className="w-6 h-6" />
        </button>
        <div className="p-6 sm:p-8">
          <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white tracking-tight">
            Bulk Enroll Students
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
            Upload an Excel file (.xlsx or .xls). The course you select below applies to every row in the file.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Required file format
                </h3>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  disabled={downloadingTemplate || loading}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  {downloadingTemplate ? "Downloading…" : "Download sample Excel"}
                </button>
              </div>
              {downloadError && (
                <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                  {downloadError}
                </p>
              )}
              <ul className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                {FORMAT_COLUMNS.map((col) => (
                  <li key={col.name}>
                    <span className="font-medium text-gray-800 dark:text-gray-200">
                      {col.name}
                    </span>
                    {col.required ? (
                      <span className="text-red-600 dark:text-red-400"> *</span>
                    ) : null}
                    {col.note ? ` — ${col.note}` : null}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="bulk-upload-course"
                className="text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Course <span className="text-red-500">*</span>
              </label>
              <select
                id="bulk-upload-course"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full p-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
                disabled={loading}
              >
                <option value="">Select a course</option>
                {courses.map((course: { _id: string; title?: string }) => (
                  <option key={course._id} value={course._id}>
                    {course.title || course._id}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="bulk-upload-file"
                className="text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Upload Excel file
              </label>
              <input
                id="bulk-upload-file"
                type="file"
                accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                className="w-full p-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 disabled:opacity-50"
                onChange={handleFileChange}
                required
                disabled={loading}
              />
            </div>
            {localError && (
              <div
                id="error-message"
                className="bg-red-50 text-red-700 rounded-lg p-3 text-sm animate-in fade-in"
                role="alert"
              >
                {localError}
              </div>
            )}
            {successMessage && (
              <div
                id="success-message"
                className="bg-green-50 text-green-700 rounded-lg p-3 text-sm animate-in fade-in"
                role="status"
              >
                {successMessage}
              </div>
            )}
            <div className="flex justify-end gap-3 mt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors duration-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 flex items-center gap-2"
              >
                {loading && (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                )}
                Bulk Enroll
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BulkUploadPopup;