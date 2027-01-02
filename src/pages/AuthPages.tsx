import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Info, PackageSearch } from 'lucide-react';

const INPUT =
  'w-full rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-normal outline-none focus:border-[#1D6FE8]';
const BUTTON = 'w-full rounded-xl bg-[#1D6FE8] py-3 text-sm font-semibold text-white';

function Field({ label, type = 'text' }: { label: string; type?: string }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  return (
    <label className="block text-sm font-semibold">
      {label}
      <span className="relative mt-1 block">
        <input name={label} required type={isPassword && show ? 'text' : type} className={INPUT} />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label="Lihat password"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1D6FE8]"
          >
            {show ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        )}
      </span>
    </label>
  );
}

export function AuthPages({ onEnter }: { onEnter: () => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');

  const switchPage = () => {
    setIsRegister(!isRegister);
    setError('');
  };

  // Sementara belum tersambung database: hanya cek isian
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (isRegister) {
      const password = String(data.get('Password'));
      if (password.length < 8 || !/[a-z]/i.test(password) || !/\d/.test(password)) {
        setError('Password minimal 8 karakter, berisi huruf dan angka.');
        return;
      }
      if (password !== data.get('Konfirmasi Password')) {
        setError('Konfirmasi password tidak sama.');
        return;
      }
    }
    onEnter();
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="flex items-center gap-3 rounded-b-[20px] bg-[#1D6FE8] px-5 py-5 text-white">
        {isRegister && (
          <button type="button" onClick={switchPage} aria-label="Kembali">
            <ArrowLeft size={20} />
          </button>
        )}
        <div>
          <h1 className="text-lg font-bold">{isRegister ? 'Daftar' : 'Lost & Found Kampus'}</h1>
          <p className="text-xs text-white/90">
            {isRegister ? 'Lost & Found Kampus' : 'Barang kembali, hati tenang.'}
          </p>
        </div>
      </header>

      <form
        key={isRegister ? 'daftar' : 'masuk'}
        onSubmit={submit}
        className="mx-auto max-w-sm space-y-4 p-5"
      >
        {!isRegister && (
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#1D6FE8]">
            <PackageSearch size={26} />
          </span>
        )}
        <h2 className="text-lg font-bold">{isRegister ? 'Buat Akun' : 'Selamat Datang'}</h2>
        <p className="text-sm text-slate-500">
          {isRegister
            ? 'Satu akun untuk melapor, mencari, dan mengembalikan barang dengan aman.'
            : 'Temukan barangmu, bantu teman kampusmu. Masuk untuk mulai saling membantu.'}
        </p>

        {isRegister && <Field label="Nama" />}
        <Field label="Email" type="email" />
        <Field label="Password" type="password" />

        {isRegister ? (
          <>
            <Field label="Konfirmasi Password" type="password" />
            <p className="text-xs text-slate-500">Gunakan minimal 8 karakter, huruf, dan angka.</p>
            <label className="flex gap-2 text-xs">
              <input type="checkbox" required />
              Saya menyetujui Syarat &amp; Ketentuan serta Kebijakan Privasi Lost &amp; Found Kampus.
            </label>
          </>
        ) : (
          <button type="button" className="text-xs text-[#1D6FE8]">
            Lupa password?
          </button>
        )}

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button className={BUTTON}>{isRegister ? 'Daftar' : 'Masuk'}</button>

        {isRegister && (
          <div className="flex gap-2 rounded-xl bg-blue-50 p-3 text-xs text-slate-600">
            <Info className="h-4 w-4 shrink-0 text-[#1D6FE8]" />
            Email dan telepon akan diverifikasi sebelum Anda mengajukan klaim. Kontak Anda tetap
            terlindungi.
          </div>
        )}

        <p className="text-center text-sm text-slate-500">
          {isRegister ? 'Sudah punya akun? ' : 'Belum punya akun? '}
          <button type="button" onClick={switchPage} className="text-[#1D6FE8]">
            {isRegister ? 'Masuk' : 'Daftar'}
          </button>
        </p>

        {!isRegister && (
          <>
            <p className="text-center text-xs text-slate-400">atau</p>
            <button type="button" className="w-full rounded-xl border border-blue-200 py-3 text-sm">
              <b className="mr-2 text-[#1D6FE8]">G</b>
              Lanjutkan dengan Google
            </button>
            <p className="text-center text-xs text-slate-400">Ruang aman untuk komunitas kampus.</p>
          </>
        )}
      </form>
    </div>
  );
}