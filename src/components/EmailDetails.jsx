import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./Layout";
import { FiArrowLeft, FiClock, FiMail, FiMoreHorizontal, FiRefreshCw, FiUser } from "react-icons/fi";
import { apiRequest, formatDate } from "../utils/api";

function EmailDetails({ emailLogId }) {
  const navigate = useNavigate();
  const [replies, setReplies] = useState([]);
  const [expandedQuotes, setExpandedQuotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReplies = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest(`/api/gmail/logs/${emailLogId}/replies`);
      setReplies(Array.isArray(data) ? data : data.replies || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [emailLogId]);

  useEffect(() => {
    loadReplies();
  }, [loadReplies]);

  return (
    <Layout>
      <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            title="Back to dashboard"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            onClick={() => navigate("/dashboard")}
          >
            <FiArrowLeft aria-hidden="true" />
            Back to Dashboard
          </button>

          <button
            type="button"
            title="Refresh"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
            onClick={loadReplies}
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} aria-hidden="true" />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <section className="overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="border-b border-gray-200 bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-6 text-white md:px-7">
            <div className="flex items-start gap-3">
              <span className="mt-1 rounded-xl bg-white/15 p-3">
                <FiMail size={22} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm text-blue-100">Email conversation</p>
                <h1 className="mt-1 text-2xl font-semibold">Replies</h1>
                <p className="mt-2 text-sm text-blue-100">
                  {replies.length} {replies.length === 1 ? "reply" : "replies"} received
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 md:p-7">
            {loading && (
              <div className="flex items-center justify-center gap-2 py-12 text-gray-500">
                <FiRefreshCw className="animate-spin" aria-hidden="true" />
                Loading replies...
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {!loading && !error && replies.length === 0 && (
              <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-12 text-center">
                <FiMail className="mx-auto text-gray-400" size={34} aria-hidden="true" />
                <h2 className="mt-3 font-semibold text-gray-700">No replies yet</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Click refresh after the recipient replies to this email.
                </p>
              </div>
            )}

            {!loading && !error && replies.length > 0 && (
              <div className="relative space-y-5 before:absolute before:bottom-5 before:left-[19px] before:top-5 before:w-px before:bg-blue-100">
                {replies.map((reply, index) => (
                  <article className="relative pl-11" key={reply._id}>
                    <span className="absolute left-0 top-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-blue-600 text-white shadow-sm">
                      <FiUser size={16} aria-hidden="true" />
                    </span>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md md:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-gray-800">
                            {reply.from || "Unknown sender"}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                            <FiMail aria-hidden="true" />
                            {reply.to || "-"}
                          </p>
                        </div>
                        <p className="flex shrink-0 items-center gap-1.5 text-xs text-gray-500">
                          <FiClock aria-hidden="true" />
                          {formatDate(reply.receivedAt)}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center gap-2 text-sm font-medium text-gray-700">
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs text-blue-700">
                          Reply {index + 1}
                        </span>
                        <span className="truncate">{reply.subject || "No subject"}</span>
                      </div>

                      <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                        {reply.text || "No message content"}
                      </p>

                      {reply.quotedText && (
                        <div className="mt-3">
                          <button
                            type="button"
                            title={expandedQuotes[reply._id] ? "Hide quoted message" : "Show quoted message"}
                            aria-label={expandedQuotes[reply._id] ? "Hide quoted message" : "Show quoted message"}
                            aria-expanded={Boolean(expandedQuotes[reply._id])}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                            onClick={() =>
                              setExpandedQuotes((current) => ({
                                ...current,
                                [reply._id]: !current[reply._id],
                              }))
                            }
                          >
                            <FiMoreHorizontal size={19} aria-hidden="true" />
                          </button>

                          {expandedQuotes[reply._id] && (
                            <div className="mt-2 border-l-2 border-gray-200 pl-3 text-sm leading-6 text-gray-500">
                              <p className="whitespace-pre-wrap break-words">{reply.quotedText}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default EmailDetails;
