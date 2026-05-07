import { useState } from "react";
import { postJSON } from "@/shared/lib/api";

const GRADIENT = "linear-gradient(135deg, #9b59b6 0%, #e67e22 60%, #e91e8c 100%)";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await postJSON("/auth/forgot-password", { email });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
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
            Reset Password
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            Enter your email to receive a reset link
          </p>

          {sent ? (
            <p className="text-sm text-gray-600 bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
              If an account exists for <strong>{email}</strong>, you will
              receive a reset link shortly.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Enter Email"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-gray-50 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:bg-white transition-colors"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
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
                {loading ? "Sending…" : "Send reset link"}
              </button>
            </form>
          )}

          <p className="mt-6 text-sm text-center">
            <a href="/login" className="text-indigo-500 hover:underline">
              Back to login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
