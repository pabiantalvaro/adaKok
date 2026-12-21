import React, { useEffect, useState } from 'react';
import andbrewLogo from '../assets/andbrew coffee logo.png';

export default function AccountPage({ brand, onSaveBrand, role, onShowToast }) {
  const [form, setForm] = useState(brand);

  useEffect(() => {
    setForm(brand);
  }, [brand]);

  const isOwner = role === 'owner';

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!isOwner) {
      onShowToast('Only Pemilik can edit brand profile');
      return;
    }
    onSaveBrand({
      ...form,
      brandName: form.brandName.trim() || 'andbrew coffee',
      initials: (form.initials.trim() || form.brandName.slice(0, 2) || 'ab').slice(0, 3),
    });
    onShowToast('Brand profile saved');
  }

  return (
    <section className="flex flex-col gap-8 max-w-[820px]">
      <div>
        <h2 className="text-[48px] font-bold leading-none text-black dark:text-[#FBF1E8]">
          Account
        </h2>
        <p className="text-[18px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-2">
          Manage your outlet identity connected to the <span className="font-bold">AdaKok</span>{' '}
          platform.
        </p>
      </div>

      {/* Live Brand Preview Card */}
      <div className="rounded-[28px] bg-gradient-to-r from-[#F96666] to-[#F9AD66] p-6 sm:p-8 flex flex-wrap items-center gap-5 text-white card-elevated">
        <div className="w-20 h-20 rounded-full bg-white p-1.5 shadow-md flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src={andbrewLogo}
            alt={form.brandName}
            className="w-full h-full object-contain rounded-full"
          />
        </div>
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white/25 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-300" />
            {form.businessType || 'Kafe & Bakery'} · Powered by AdaKok
          </div>
          <h3 className="text-[32px] font-bold leading-tight truncate">{form.brandName}</h3>
          <p className="text-[16px] text-white/90">
            {form.outletName} · {form.city}
          </p>
          {form.tagline && <p className="text-[14px] text-white/80 mt-1 italic">{form.tagline}</p>}
        </div>
      </div>

      {/* Brand / Profile Editor Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[28px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#EFECEC] dark:border-[#3E3129] p-6 sm:p-8 flex flex-col gap-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[24px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
            Brand & Outlet Profile
          </h3>
          {!isOwner && (
            <span className="text-[12px] font-bold px-3 py-1 rounded-full bg-[#F8C465] text-[#532F0E]">
              Read-only (Karyawan)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Brand Name"
            value={form.brandName}
            disabled={!isOwner}
            onChange={(v) => handleChange('brandName', v)}
          />
          <Field
            label="Monogram / Initials"
            value={form.initials}
            disabled={!isOwner}
            onChange={(v) => handleChange('initials', v)}
            maxLength={3}
          />
          <Field
            label="Outlet / Branch"
            value={form.outletName}
            disabled={!isOwner}
            onChange={(v) => handleChange('outletName', v)}
          />
          <Field
            label="Business Type"
            value={form.businessType}
            disabled={!isOwner}
            onChange={(v) => handleChange('businessType', v)}
          />
          <Field
            label="City / Area"
            value={form.city}
            disabled={!isOwner}
            onChange={(v) => handleChange('city', v)}
          />
          <Field
            label="Operational Hours"
            value={form.hours}
            disabled={!isOwner}
            onChange={(v) => handleChange('hours', v)}
          />
          <Field
            label="WhatsApp Companion"
            value={form.whatsapp}
            disabled={!isOwner}
            onChange={(v) => handleChange('whatsapp', v)}
          />
          <Field
            label="GoBiz Outlet ID"
            value={form.gobizId}
            disabled={!isOwner}
            onChange={(v) => handleChange('gobizId', v)}
          />
        </div>

        <Field
          label="Tagline / Short Bio"
          value={form.tagline}
          disabled={!isOwner}
          onChange={(v) => handleChange('tagline', v)}
        />

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={!isOwner}
            className="h-[46px] px-7 rounded-[120px] bg-[#F96666] text-white text-[16px] font-bold cursor-pointer hover:bg-[#f05252] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            Save profile
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Signed out (demo session)')}
            className="h-[46px] px-6 rounded-[120px] bg-white dark:bg-[#332721] border border-[#D2CCCC] dark:border-[#4B3B31] text-[#532F0E] dark:text-[#FBF1E8] text-[16px] cursor-pointer hover:border-[#F96666] transition-colors"
          >
            Sign out
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({ label, value, onChange, disabled, maxLength }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
        {label}
      </span>
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-[44px] px-4 rounded-[14px] bg-white dark:bg-[#1A1410] border border-[#DFD8D8] dark:border-[#3E3129] text-[16px] text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666] disabled:opacity-60"
      />
    </label>
  );
}
