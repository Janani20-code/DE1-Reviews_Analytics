import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { postJSON } from "@/shared/lib/api";

const GRADIENT = "linear-gradient(135deg, #9b59b6 0%, #e67e22 60%, #e91e8c 100%)";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") ?? "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await postJSON("/auth/reset-password", { token, password });
      setDone(true);
      setTimeout(() => navigate("/login", { replace: true }), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row md:items-center md:justify-center bg-[#f0f2f5]">

      {/* Mobile gradient header */}
      <div
        className="md:hidden flex flex-col items-center justify-center pt-12 pb-10 px-6 text-white"
        style={{ background: GRADIENT }}
      >
        <h2 className="text-2xl font-bold tracking-tight mb-1">KalaiOS</h2>
        <p className="text-sm text-white/75 text-center">
          Helping D2C founders be 10x productive
        </p>
      </div>

      <div className="flex flex-col md:flex-row w-full md:max-w-3xl md:rounded-2xl md:shadow-lg md:overflow-hidden bg-white -mt-5 rounded-t-3xl md:mt-0 md:rounded-none flex-1 md:flex-none">

        {/* Desktop left gradient panel */}
        <div
          className="hidden md:flex flex-col items-center justify-center w-[45%] p-10 text-white"
          style={{ background: GRADIENT }}
        >
          <h2 className="text-3xl font-bold tracking-tight mb-3">KalaiOS</h2>
          <p className="text-sm text-white/80 text-center leading-relaxed">
            Helping D2C founders be
            <br />
            10x productive
          </p>
        </div>

        {/* Form panel */}
        <div className="flex flex-col justify-center w-full md:w-[55%] px-6 sm:px-10 py-10">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            New Password
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            Choose a strong password for your account
          </p>

          {done ? (
            <p className="text-sm text-gray-600 bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
              Password updated! Redirecting to login…
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm bg-gray-50 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:bg-white transition-colors"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gray-900 text-white rounded-full py-3 text-sm font-semibold hover:bg-gray-700 active:scale-[0.98] disabled:opacity-50 transition-all"
              >
                {loading ? "Saving…" : "Set password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
