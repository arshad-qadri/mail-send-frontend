import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";
import "./App.css";
import AuthCallback from "./components/AuthCallback";
import Dashboard from "./components/Dashboard";
import EmailDetails from "./components/EmailDetails";
import EmailForm from "./components/EmailForm";
import Layout from "./components/Layout";
import LoginPage from "./components/Login";
import { TOKEN_KEY } from "./utils/api";

function ProtectedRoute({ children }) {
  if (!localStorage.getItem(TOKEN_KEY)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function EmailDetailsRoute() {
  const { emailLogId } = useParams();
  return <EmailDetails emailLogId={emailLogId} />;
}

function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="top-center" autoClose={3000} />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/send-email"
          element={
            <ProtectedRoute>
              <Layout>
                <EmailForm />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/email/:emailLogId"
          element={
            <ProtectedRoute>
              <EmailDetailsRoute />
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            <Navigate
              to={localStorage.getItem(TOKEN_KEY) ? "/dashboard" : "/login"}
              replace
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
