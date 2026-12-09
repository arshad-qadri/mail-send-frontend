import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FiChevronLeft, FiChevronRight, FiClock, FiMail, FiMessageCircle, FiRefreshCw, FiRotateCw } from "react-icons/fi";
import Layout from "./Layout";
import { apiRequest, formatDate } from "../utils/api";

const initialPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
};

function Dashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState("");

  async function loadLogs(page = 1) {
    try {
      setLoading(true);
      setMessage("");
      const data = await apiRequest(`/api/gmail/logs?page=${page}&limit=10`);
      setLogs(data.logs || []);
      setPagination({ ...initialPagination, ...(data.pagination || {}) });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function syncReplies() {
    try {
      setSyncing(true);
      setMessage("Syncing replies...");
      const data = await apiRequest("/api/gmail/sync", { method: "POST" });
      setMessage(
        `Sync completed. Checked: ${data.checked || 0}, Replied: ${data.replied || 0}`
      );
      await loadLogs(pagination.page);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    loadLogs(1);

    if (searchParams.get("gmail") === "connected") {
      setMessage(
        `Gmail connected successfully${
          searchParams.get("gmailEmail")
            ? ` - ${searchParams.get("gmailEmail")}`
            : ""
        }`
      );
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  return (
    <Layout>
      <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        {message && (
          <p className="mb-5 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
            {message}
          </p>
        )}

        <section className="rounded-2xl bg-white p-5 shadow-xl md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-gray-800">Dashboard</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                title="Sync replies"
                disabled={syncing}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gray-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
                onClick={syncReplies}
              >
                <FiRefreshCw className={syncing ? "animate-spin" : ""} size={16} aria-hidden="true" />
                {syncing ? "Syncing..." : "Sync"}
              </button>
              <button
                type="button"
                title="Refresh"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                onClick={() => loadLogs(pagination.page)}
              >
                <FiRotateCw size={16} aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
                <FiRefreshCw className="animate-spin" size={18} aria-hidden="true" />
                Loading emails...
              </div>
            ) : logs.length === 0 ? (
              <p className="py-8 text-center text-gray-500">No emails found.</p>
            ) : (
              <table className="w-full min-w-[780px] border-separate border-spacing-y-2 text-left text-sm">
                <thead>
                  <tr className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-800">
                    <th className="rounded-l-xl px-3 py-3 font-semibold">Recipient</th>
                    <th className="px-3 py-3 font-semibold">Subject</th>
                    <th className="px-3 py-3 font-semibold">Sent At</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Replies</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((email) => (
                    <tr
                      key={email._id}
                      role="button"
                      tabIndex={0}
                      title="Open email replies"
                      className="group cursor-pointer text-gray-700 outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      onClick={() => navigate(`/email/${email._id}`)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          navigate(`/email/${email._id}`);
                        }
                      }}
                    >
                      <td className="rounded-l-xl bg-gray-50 px-3 py-4 transition group-hover:bg-blue-50">
                        <div className="flex min-w-[190px] items-center gap-2">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                            <FiMail aria-hidden="true" />
                          </span>
                          <span className="truncate font-medium" title={email.to}>{email.to}</span>
                        </div>
                      </td>
                      <td className="max-w-[260px] bg-gray-50 px-3 py-4 transition group-hover:bg-blue-50">
                        <span className="block max-w-[260px] truncate" title={email.subject}>
                          {email.subject || "No subject"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap bg-gray-50 px-3 py-4 text-gray-500 transition group-hover:bg-blue-50">
                        <span className="inline-flex items-center gap-1.5">
                          <FiClock aria-hidden="true" />
                          {formatDate(email.sentAt)}
                        </span>
                      </td>
                      <td className="bg-gray-50 px-3 py-4 transition group-hover:bg-blue-50">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${email.replyStatus === "replied" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${email.replyStatus === "replied" ? "bg-green-500" : "bg-amber-500"}`} />
                          {email.replyStatus === "replied" ? "Replied" : "Pending"}
                        </span>
                      </td>
                      <td className="rounded-r-xl bg-gray-50 px-3 py-4 transition group-hover:bg-blue-50">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium text-gray-600 shadow-sm">
                          <FiMessageCircle aria-hidden="true" />
                          {email.replyCount || 0}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-6 flex flex-col items-center justify-center gap-2">
            <span className="text-xs text-gray-400">
              Showing {pagination.total ? (pagination.page - 1) * pagination.limit + 1 : 0}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total || 0}
            </span>

            <div className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white p-1 shadow-sm">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                title="Previous page"
                aria-label="Previous page"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-gray-600 transition hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => loadLogs(pagination.page - 1)}
              >
                <FiChevronLeft size={18} aria-hidden="true" />
              </button>

              <span className="rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm">
                {pagination.page} <span className="font-normal text-blue-100">/ {pagination.totalPages || 1}</span>
              </span>

              <button
                type="button"
                disabled={!pagination.hasNextPage}
                title="Next page"
                aria-label="Next page"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-gray-600 transition hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => loadLogs(pagination.page + 1)}
              >
                <FiChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default Dashboard;
