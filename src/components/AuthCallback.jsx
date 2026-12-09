import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TOKEN_KEY } from "../utils/api";

function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const token =
      searchParams.get("token") ||
      searchParams.get("access_token") ||
      searchParams.get("accessToken") ||
      hashParams.get("token") ||
      hashParams.get("access_token");
    const callbackError = searchParams.get("error") || hashParams.get("error");

    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
      navigate("/dashboard", { replace: true });
      return;
    }

    setError(callbackError || "Google login failed. Please try again.");
  }, [navigate, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        {error ? (
          <>
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              className="mt-5 rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white hover:bg-indigo-700"
              onClick={() => navigate("/login", { replace: true })}
            >
              Back to login
            </button>
          </>
        ) : (
          <p className="text-gray-600">Completing Google login...</p>
        )}
      </div>
    </div>
  );
}

export default AuthCallback;
