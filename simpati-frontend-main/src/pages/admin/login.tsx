import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setAuth } from "@/lib/auth";
import api from "@/lib/api";

export default function Login() {
  const navigate = useNavigate();
  const [data, setData] = useState({ email: "", password: "" });
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setErrors({});

    try {
      const res = await api.post("/admin/login", data);
      setAuth(res.data.token, "admin");
      navigate("/admin/profile");
    } catch (err: any) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        setErrors({ email: err.response.data.message });
      } else {
        setErrors({ email: "Terjadi kesalahan, coba lagi." });
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-md border p-8 shadow-md">
        <h1 className="mb-6 text-center text-2xl font-semibold">
          Masuk Akun Admin
        </h1>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="mb-1 block">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={data.email}
              onChange={(e) => setData({ ...data, email: e.target.value })}
              className="block w-full border px-3 py-2"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-500">{errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block">
              Kata Sandi
            </label>
            <input
              id="password"
              type="password"
              required
              value={data.password}
              onChange={(e) => setData({ ...data, password: e.target.value })}
              className="block w-full border px-3 py-2"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-500">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={processing}
            className="mt-2 w-full cursor-pointer bg-black py-2 text-white transition hover:bg-gray-800"
          >
            {processing ? "Memproses..." : "Login"}
          </button>
        </form>
        <p className="mt-6 text-center">
          Belum memiliki akun?{" "}
          <a href="/admin/register" className="cursor-pointer underline">
            Silahkan daftar.
          </a>
        </p>
      </div>
    </div>
  );
}
