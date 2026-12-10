import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { baseUrl, googleLoginPath } from "../../variable";
import { apiRequest, TOKEN_KEY } from "../utils/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [setupPasswordConfirmation, setSetupPasswordConfirmation] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [showPasswordSetup, setShowPasswordSetup] = useState(false);
  const [showSetupPassword, setShowSetupPassword] = useState(false);
  const [showSetupConfirmation, setShowSetupConfirmation] = useState(false);
  const [setupLoading, setSetupLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!email || !password) {
      setError("Please enter both email and password.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await apiRequest("/api/user/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (result.success === false || !result.token) {
        setError(result?.message || "Login failed. Please try again.");
        return;
      }
      localStorage.setItem(TOKEN_KEY, result?.token);
      toast.success("Logged In!");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err?.code === "PASSWORD_SETUP_REQUIRED" && err?.data?.setupToken) {
        setSetupToken(err.data.setupToken);
        setShowPasswordSetup(true);
        setError("");
        return;
      }
      setError(err?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSetup = async (e) => {
    e.preventDefault();

    if (setupPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (setupPassword !== setupPasswordConfirmation) {
      setError("Passwords do not match.");
      return;
    }

    setSetupLoading(true);
    setError("");

    try {
      const result = await apiRequest("/api/user/set-password", {
        method: "POST",
        headers: { Authorization: `Bearer ${setupToken}` },
        body: JSON.stringify({ password: setupPassword }),
      });

      if (!result?.token) {
        throw new Error("Password was set, but login could not be completed.");
      }

      localStorage.setItem(TOKEN_KEY, result.token);
      toast.success("Password set successfully!");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err?.message || "Unable to set password. Please try again.");
    } finally {
      setSetupLoading(false);
    }
  };

  function handleGoogleLogin() {
    window.location.assign(`${baseUrl}${googleLoginPath}`);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white shadow-lg rounded-2xl p-8">
        <h1 className="text-2xl font-semibold text-gray-800 text-center">
          Sign in to your account
        </h1>
        <p className="text-sm text-gray-500 text-center mt-2">
          {showPasswordSetup
            ? "Create an application password to continue"
            : "Enter your credentials to continue"}
        </p>

        {error && (
          <div className="mt-4 text-sm text-red-700 bg-red-50 border border-red-100 p-3 rounded">
            {error}
          </div>
        )}

        {!showPasswordSetup && <button
          type="button"
          onClick={handleGoogleLogin}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white py-2 font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path
              fill="#4285F4"
              d="M21.35 12.23c0-.71-.06-1.4-.18-2.05H12v3.88h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.7 2.91-4.2 2.91-7.22Z"
            />
            <path
              fill="#34A853"
              d="M12 21.5c2.63 0 4.84-.87 6.45-2.35l-3.14-2.45c-.87.58-1.98.92-3.31.92-2.54 0-4.7-1.72-5.47-4.03H3.29v2.53A9.74 9.74 0 0 0 12 21.5Z"
            />
            <path
              fill="#FBBC05"
              d="M6.53 13.59A5.85 5.85 0 0 1 6.22 12c0-.55.1-1.09.31-1.59V7.88H3.29A9.5 9.5 0 0 0 2.25 12c0 1.49.36 2.9 1.04 4.12l3.24-2.53Z"
            />
            <path
              fill="#EA4335"
              d="M12 6.38c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.84 3.48 14.63 2.5 12 2.5a9.74 9.74 0 0 0-8.71 5.38l3.24 2.53c.77-2.31 2.93-4.03 5.47-4.03Z"
            />
          </svg>
          Continue with Google
        </button>}

        {!showPasswordSetup && <div className="mt-5 flex items-center gap-3 text-xs text-gray-400">
          <span className="h-px flex-1 bg-gray-200" />
          <span>OR</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>}

        {showPasswordSetup ? (
          <form className="mt-6" onSubmit={handlePasswordSetup} noValidate>
            <label className="block relative">
              <span className="text-sm font-medium text-gray-700">New password</span>
              <input
                type={showSetupPassword ? "text" : "password"}
                value={setupPassword}
                onChange={(e) => setSetupPassword(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                placeholder="At least 8 characters"
                required
              />
              <button
                type="button"
                onClick={() => setShowSetupPassword((value) => !value)}
                className="absolute right-2 top-9 text-sm text-gray-600 hover:text-gray-800"
              >
                {showSetupPassword ? "Hide" : "Show"}
              </button>
            </label>

            <label className="mt-4 block relative">
              <span className="text-sm font-medium text-gray-700">Confirm password</span>
              <input
                type={showSetupConfirmation ? "text" : "password"}
                value={setupPasswordConfirmation}
                onChange={(e) => setSetupPasswordConfirmation(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                placeholder="Re-enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowSetupConfirmation((value) => !value)}
                className="absolute right-2 top-9 text-sm text-gray-600 hover:text-gray-800"
              >
                {showSetupConfirmation ? "Hide" : "Show"}
              </button>
            </label>

            <button
              type="submit"
              disabled={setupLoading}
              className="mt-6 w-full cursor-pointer rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {setupLoading ? "Setting password..." : "Set password and continue"}
            </button>
          </form>
        ) : (
        <form className="mt-5" onSubmit={handleSubmit} noValidate>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="block mt-4 relative">
            <span className="text-sm font-medium text-gray-700">Password</span>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-9 text-sm text-gray-600 hover:text-gray-800"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full py-2 rounded-lg bg-indigo-600 cursor-pointer text-white font-medium hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        )}
      </div>
    </div>
  );
}
