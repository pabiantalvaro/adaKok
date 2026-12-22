import React, { useState } from 'react';

export default function OnboardingModal({ displayName, onStartBlank, onLoadDemo }) {
  const [brandName, setBrandName] = useState('');
  const [businessType, setBusinessType] = useState('Kafe & Bakery');
  const [outletName, setOutletName] = useState('Outlet Utama');
  const [city, setCity] = useState('Bogor');
  const [whatsapp, setWhatsapp] = useState('');
  const [cashAvailable, setCashAvailable] = useState('0');
  const [busy, setBusy] = useState(false);

  async function handleStartBlank(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await onStartBlank({
        brandName: brandName.trim() || 'Usaha Baru',
        businessType,
        outletName,
        city,
        whatsapp,
        cashAvailable: Number(cashAvailable) || 0,
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleLoadDemo() {
    setBusy(true);
    try {
      await onLoadDemo();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFFAF5] dark:bg-[#120D0A] flex items-center justify-center p-4">
      <div className="w-full max-w-[560px] rounded-[28px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-6 sm:p-8 shadow-xl flex flex-col gap-5">
        <div>
          <h1 className="adakok-wordmark font-display text-[42px] font-bold leading-none">
            AdaKok
          </h1>
          <h2 className="font-display text-[28px] font-bold text-[#23150C] dark:text-[#FBF1E8] mt-3 leading-tight">
            Selamat datang, {displayName || 'Pemilik'}!
          </h2>
          <p className="text-[14px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-1">
            Akun baru kamu terpisah dan mulai dari <b>0</b>. Isi data usaha untuk mulai kosong, atau muat data contoh <b>andbrew coffee</b>.
          </p>
        </div>

        <form onSubmit={handleStartBlank} className="flex flex-col gap-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field
              label="Nama Usaha / Brand"
              value={brandName}
              onChange={setBrandName}
              placeholder="e.g. Kopi Senja"
              required
            />
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
                Jenis Usaha
              </span>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="h-[44px] pl-3.5 pr-10 rounded-[14px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[14px] text-[#532F0E] dark:text-[#FBF1E8]"
              >
                <option>Kafe &amp; Bakery</option>
                <option>Restoran / Kuliner</option>
                <option>Ritel / Toko Umum</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field
              label="Cabang / Lokasi"
              value={outletName}
              onChange={setOutletName}
              placeholder="Outlet Utama"
            />
            <Field label="Kota" value={city} onChange={setCity} placeholder="Bogor" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field
              label="WhatsApp Outlet"
              value={whatsapp}
              onChange={setWhatsapp}
              placeholder="+62 812-xxxx-xxxx"
            />
            <Field
              label="Saldo Kas Awal (Rp)"
              type="number"
              value={cashAvailable}
              onChange={setCashAvailable}
              placeholder="0"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="mt-2 h-[50px] rounded-[16px] bg-[#F96666] text-white text-[16px] font-bold cursor-pointer hover:bg-[#f05252] transition-colors disabled:opacity-60"
          >
            {busy ? 'Menyiapkan toko…' : 'Mulai dari 0 (Buat Toko Kosong)'}
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-[#EFE6DE] dark:bg-[#3A2E26]" />
          <span className="text-[12px] text-[#532F0E]/55 dark:text-[#F2DEC9]/55">atau</span>
          <div className="flex-1 h-px bg-[#EFE6DE] dark:bg-[#3A2E26]" />
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleLoadDemo}
          className="h-[48px] rounded-[16px] bg-[#F9AD66]/30 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8] text-[14px] font-bold cursor-pointer hover:bg-[#F9AD66]/50 transition-colors disabled:opacity-60"
        >
          Isi Data Demo (andbrew coffee — 35 Stok &amp; 14 Menu)
        </button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text', required = false }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
        {label}
      </span>
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-[44px] px-3.5 rounded-[14px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[14px] text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666]"
      />
    </label>
  );
}
