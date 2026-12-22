import React from 'react';
import { Icon } from './Icon';

export default function ProfileModal({
  open,
  onClose,
  role,
  onRoleChange,
  onlineEnabled,
  onToggleOnline,
  trustProgress,
  poLimit,
  onShowToast,
}) {
  if (!open) return null;

  const isOwner = role === 'owner';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] flex items-start justify-end p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[28px] w-full max-w-[380px] p-6 shadow-2xl border border-[#EFECEC] mt-16 max-h-[calc(100vh-100px)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="profile-btn-bg w-14 h-14 rounded-full border border-[#F9AD66]/60 flex items-center justify-center shrink-0">
              <span className="text-[22px] font-bold text-[#532F0E]">AK</span>
            </div>
            <div>
              <h3 className="text-[24px] font-bold text-[#532F0E] leading-tight">AdaKok Kitchen</h3>
              <p className="text-[14px] text-[#532F0E]/70">Kafe & Bakery · Outlet Utama</p>
              <span className="inline-flex items-center gap-1.5 mt-1 text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-[#F9AD66]/25 text-[#532F0E]">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                WA Cloud & GoBiz Connected
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-8 h-8 rounded-full bg-[#F5F5F5] text-[#532F0E] flex items-center justify-center cursor-pointer hover:bg-[#EAEAEA]"
          >
            <Icon name="close" size={14} />
          </button>
        </div>

        {/* Role Switcher (RBAC Demo) */}
        <div className="mt-6">
          <p className="text-[13px] uppercase tracking-wider text-[#532F0E]/60 font-bold mb-2">
            Active Role (RBAC)
          </p>
          <div className="grid grid-cols-2 gap-2 bg-[#F5F5F5] p-1 rounded-[16px]">
            <button
              type="button"
              onClick={() => {
                onRoleChange('owner');
                onShowToast('Switched to Owner (full access)');
              }}
              className={`py-2 px-3 rounded-[12px] text-[15px] font-bold cursor-pointer transition-colors ${
                isOwner ? 'bg-[#F96666] text-white' : 'text-[#532F0E]/75 hover:text-[#532F0E]'
              }`}
            >
              Pemilik
            </button>
            <button
              type="button"
              onClick={() => {
                onRoleChange('staff');
                onShowToast('Switched to Staff (operational only)');
              }}
              className={`py-2 px-3 rounded-[12px] text-[15px] font-bold cursor-pointer transition-colors ${
                !isOwner ? 'bg-[#F96666] text-white' : 'text-[#532F0E]/75 hover:text-[#532F0E]'
              }`}
            >
              Karyawan
            </button>
          </div>
          <p className="text-[12px] text-[#532F0E]/65 mt-2 leading-relaxed">
            {isOwner
              ? 'Full access to cash-aware PO approvals, margins, policy limits, and channel buffers.'
              : 'Operational view only: stock levels & restock notes. Cash, PO approvals, and margins are hidden.'}
          </p>
        </div>

        {/* Channel Quota & Buffer */}
        <div className="mt-5 pt-5 border-t border-[#EFECEC]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[16px] font-bold text-[#532F0E]">GoFood Auto-Buffer</p>
              <p className="text-[13px] text-[#532F0E]/65">
                Pause online menu when stock ≤ 2 units
              </p>
            </div>
            <button
              type="button"
              disabled={!isOwner}
              onClick={() => {
                onToggleOnline();
                onShowToast(
                  onlineEnabled
                    ? 'GoFood auto-buffer paused'
                    : 'GoFood auto-buffer active'
                );
              }}
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                !isOwner ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
              } ${onlineEnabled ? 'bg-[#F96666]' : 'bg-[#D2CCCC]'}`}
              aria-label="Toggle GoFood auto-buffer"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  onlineEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Trust Ladder & Policy Engine (Owner only) */}
        {isOwner && (
          <div className="mt-5 pt-5 border-t border-[#EFECEC]">
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[15px] font-bold text-[#532F0E]">Trust Ladder · Level 1</p>
              <span className="text-[13px] font-bold text-[#F96666]">{trustProgress}/10</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#F5F5F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F96666] to-[#F9AD66] transition-all duration-300"
                style={{ width: `${Math.min(100, trustProgress * 10)}%` }}
              />
            </div>
            <p className="text-[12px] text-[#532F0E]/65 mt-2">
              {Math.max(0, 10 - trustProgress)} more unedited approvals to unlock routine auto-PO under{' '}
              <span className="font-bold text-[#532F0E]">Rp {poLimit.toLocaleString('id-ID')}</span>.
            </p>
          </div>
        )}

        {/* Integrations & Quick Info */}
        <div className="mt-5 pt-5 border-t border-[#EFECEC] flex flex-col gap-2.5 text-[14px] text-[#532F0E]">
          <div className="flex items-center justify-between">
            <span className="opacity-75">WhatsApp Companion</span>
            <span className="font-bold">+62 812-3456-7890</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="opacity-75">Outlet ID (GoBiz)</span>
            <span className="font-bold">GBZ-IPB-014</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="opacity-75">Quiet Hours</span>
            <span className="font-bold">22:00 – 06:00 WIB</span>
          </div>
        </div>

        {/* Footer actions */}
        <div className="mt-6 flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              onShowToast('Briefing Pagi sent to WhatsApp');
              onClose();
            }}
            className="flex-1 h-[42px] rounded-[120px] bg-[#F9AD66]/30 text-[#532F0E] text-[15px] font-bold cursor-pointer hover:bg-[#F9AD66]/50 transition-colors"
          >
            Send Briefing
          </button>
          <button
            type="button"
            onClick={() => {
              onShowToast('Signed out (demo session)');
              onClose();
            }}
            className="h-[42px] px-4 rounded-[120px] bg-[#F5F5F5] text-[#532F0E]/80 text-[15px] cursor-pointer hover:bg-[#EAEAEA] transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
