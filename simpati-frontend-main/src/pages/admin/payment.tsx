import AdminLayout from "@/layouts/admin/admin-layout";
import { useEffect, useState } from "react";
import api from "@/lib/api";

interface StudentProfile {
  full_name: string;
}
interface Student {
  username: string;
  studentProfile: StudentProfile | null;
}
interface Program {
  name: string;
  price: number;
}
interface Registration {
  id: number;
  status: "pending" | "accepted" | "rejected";
  student: Student;
  program: Program;
}
interface Payment {
  id: number;
  file: string;
  status: "pending" | "accepted" | "rejected";
  registration: Registration;
}

function StatusBadge({
  status,
}: {
  status: "pending" | "accepted" | "rejected";
}) {
  const styles = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };
  const labels = {
    pending: "Menunggu",
    accepted: "Diterima",
    rejected: "Ditolak",
  };
  return (
    <span className={"px-2 py-0.5 text-xs font-semibold " + styles[status]}>
      {labels[status]}
    </span>
  );
}

function VerifyModal({
  payment,
  onClose,
  onVerified,
}: {
  payment: Payment;
  onClose: () => void;
  onVerified: (id: number, status: "accepted" | "rejected") => void;
}) {
  const [processing, setProcessing] = useState(false);

  async function handleVerify(status: "accepted" | "rejected") {
    setProcessing(true);
    try {
      await api.put("/admin/payment/" + payment.id, { status });
      onVerified(payment.id, status);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md bg-white p-6 shadow-xl">
        <h2 className="mb-2 text-lg font-bold">Verifikasi Pembayaran</h2>
        <div className="mb-4">
          <p className="text-sm text-gray-500">Mahasiswa</p>
          <p className="font-semibold">
            {payment.registration.student.studentProfile?.full_name ??
              payment.registration.student.username}
          </p>
        </div>
        <div className="mb-4">
          <p className="text-sm text-gray-500">Program</p>
          <p className="font-semibold">{payment.registration.program.name}</p>
        </div>
        <div className="mb-6">
          <p className="text-sm text-gray-500">Total Pembayaran</p>
          <p className="font-semibold">
            Rp{" "}
            {Number(payment.registration.program.price).toLocaleString("id-ID")}
          </p>
        </div>
        <div className="mb-6">
          <p className="mb-2 text-sm text-gray-500">Bukti Pembayaran</p>
          <a
            href={"http://localhost:8000/storage/" + payment.file}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold underline"
          >
            Lihat File
          </a>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={processing}
            className="flex-1 border py-2 text-sm font-semibold hover:bg-gray-100 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={() => handleVerify("rejected")}
            disabled={processing}
            className="flex-1 border border-red-500 py-2 text-sm font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
          >
            Tolak
          </button>
          <button
            onClick={() => handleVerify("accepted")}
            disabled={processing}
            className="flex-1 bg-black py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {processing ? "Memproses..." : "Terima"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Payment() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get("/admin/payment").then((res) => setPayments(res.data));
  }, []);

  function handleVerified(id: number, status: "accepted" | "rejected") {
    setPayments(payments.map((p) => (p.id === id ? { ...p, status } : p)));
  }

  const filtered = payments.filter((payment) => {
    const name =
      payment.registration.student.studentProfile?.full_name ??
      payment.registration.student.username;
    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      payment.registration.program.name
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  });

  return (
    <AdminLayout active="payment">
      {selectedPayment && (
        <VerifyModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onVerified={handleVerified}
        />
      )}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Verifikasi Pembayaran</h1>
        <p className="text-gray-500">Verifikasi bukti pembayaran mahasiswa</p>
      </div>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Cari mahasiswa atau program..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border bg-white px-4 py-3 text-sm focus:outline-none"
        />
      </div>
      <div className="overflow-x-auto border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-center font-semibold">Mahasiswa</th>
              <th className="px-6 py-3 text-center font-semibold">Program</th>
              <th className="px-6 py-3 text-center font-semibold">Harga</th>
              <th className="px-6 py-3 text-center font-semibold">Status</th>
              <th className="px-6 py-3 text-center font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                  Tidak ada data yang ditemukan.
                </td>
              </tr>
            ) : (
              filtered.map((payment) => (
                <tr key={payment.id} className="border-b last:border-0">
                  <td className="px-6 py-4 text-center">
                    {payment.registration.student.studentProfile?.full_name ??
                      payment.registration.student.username}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {payment.registration.program.name}
                  </td>
                  <td className="px-6 py-4 text-center">
                    Rp{" "}
                    {Number(payment.registration.program.price).toLocaleString(
                      "id-ID",
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="px-6 py-4 text-center">
                    {payment.status === "pending" ? (
                      <button
                        onClick={() => setSelectedPayment(payment)}
                        className="text-sm font-semibold underline hover:text-gray-600"
                      >
                        Verifikasi
                      </button>
                    ) : (
                      <span className="text-sm text-gray-400">Selesai</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
