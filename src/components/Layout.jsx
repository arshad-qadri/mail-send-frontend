import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FiAlertTriangle, FiGrid, FiLogOut, FiMail, FiMenu, FiSend, FiX } from "react-icons/fi";
import { apiRequest, TOKEN_KEY } from "../utils/api";

function Layout({ children }) {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [gmailStatus, setGmailStatus] = useState(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-blue-600 text-white shadow-sm"
        : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
    }`;

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    navigate("/login", { replace: true });
  }

  useEffect(() => {
    if (!showLogoutModal) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowLogoutModal(false);
        setMobileDrawerOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [showLogoutModal]);

  useEffect(() => {
    apiRequest("/api/gmail/status")
      .then(setGmailStatus)
      .catch(() => setGmailStatus(null));
  }, []);

  const navigation = (
    <>
      <NavLink
        to="/dashboard"
        className={navClass}
        onClick={() => setMobileDrawerOpen(false)}
      >
        <FiGrid size={19} aria-hidden="true" />
        Dashboard
      </NavLink>
      <NavLink
        to="/send-email"
        className={navClass}
        onClick={() => setMobileDrawerOpen(false)}
      >
        <FiSend size={19} aria-hidden="true" />
        Send Email
      </NavLink>
    </>
  );

  const brand = (
    <button
      type="button"
      className="inline-flex cursor-pointer items-center gap-3 text-left"
      onClick={() => navigate("/dashboard")}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
        <FiMail size={20} aria-hidden="true" />
      </span>
      <span>
        <span className="block text-base font-bold leading-tight text-gray-800">Email Tracker</span>
        <span className="block text-xs text-gray-400">Smart email workspace</span>
      </span>
    </button>
  );

  return (
    <div className="dashboard-shell">
      <aside
        className={`dashboard-sidebar flex min-w-0 flex-col overflow-hidden border-r border-gray-200 bg-white ${mobileDrawerOpen ? "is-open" : ""}`}
        style={{ position: "sticky", top: 0, height: "100vh", alignSelf: "start" }}
      >
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          {brand}
          <button
            type="button"
            title="Close menu"
            aria-label="Close menu"
            className="dashboard-mobile-close inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
            onClick={() => setMobileDrawerOpen(false)}
          >
            <FiX aria-hidden="true" />
          </button>
        </div>

        
        <nav className="flex flex-1 flex-col gap-2 px-4 py-3">{navigation}</nav>

        {gmailStatus && (
          <div className="border-t border-gray-100 px-4 py-4">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3">
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-medium uppercase tracking-wide text-gray-400">
                  Gmail account
                </span>
                <span className="block truncate text-xs font-semibold text-gray-700">
                  {gmailStatus.connected ? gmailStatus.gmailEmail || "Connected" : "Not connected"}
                </span>
              </span>
              {gmailStatus.connected && (
                <span
                  title="Gmail connected"
                  aria-label="Gmail connected"
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-500 shadow-sm ring-4 ring-green-100"
                />
              )}
            </div>
          </div>
        )}

        <div className="border-t border-gray-100 p-4">
          <button
            type="button"
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-red-50 hover:text-red-600"
            onClick={() => setShowLogoutModal(true)}
          >
            <FiLogOut size={19} aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>

      <div className="dashboard-main min-w-0">
        <header className="dashboard-mobile-header">
          <button
            type="button"
            title="Open menu"
            aria-label="Open menu"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50"
            onClick={() => setMobileDrawerOpen(true)}
          >
            <FiMenu size={20} aria-hidden="true" />
          </button>
          {brand}
        </header>
        <main className="min-h-screen flex-1">{children}</main>
      </div>

      {mobileDrawerOpen && (
        <div
          className="dashboard-mobile-overlay"
          role="presentation"
          onClick={() => setMobileDrawerOpen(false)}
        />
      )}

      {showLogoutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <FiAlertTriangle size={22} aria-hidden="true" />
              </span>
              <button
                type="button"
                title="Close"
                aria-label="Close logout confirmation"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                onClick={() => setShowLogoutModal(false)}
              >
                <FiX aria-hidden="true" />
              </button>
            </div>
            <h2 id="logout-title" className="mt-4 text-lg font-semibold text-gray-800">
              Logout from Email Tracker?
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              You will need to sign in again to access your dashboard or email.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                onClick={logout}
              >
                <FiLogOut aria-hidden="true" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Layout;
