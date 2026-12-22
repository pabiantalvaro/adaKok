import React, { useEffect, useRef, useState } from 'react';
import { formatQty, formatRupiah } from '../data/inventory';
import { processWhatsAppMessage } from '../utils/waAgent';
import { Icon } from './Icon';

const QUICK_CHIPS = [
  'laku 2 kopi susu',
  'gofood 2 oat latte',
  'stok kritis?',
  'kas berapa?',
  'margin menu?',
  'expired?',
  'briefing pagi',
];

function renderBoldText(text) {
  const parts = String(text).split(/(\*[^*]+\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('*') && part.endsWith('*') ? (
      <strong key={idx} className="font-bold">
        {part.slice(1, -1)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function nowTime() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export default function WhatsAppCompanion({
  role,
  brand,
  allItems,
  menus,
  requests,
  purchaseOrders,
  cashAvailable,
  dueSoon,
  onlineEnabled,
  trustProgress,
  poLimit,
  onExecuteOrder,
  onApproveRequest,
  onUpdateRequestQty,
  onDismissRequest,
  onRbacBlocked,
  onOpenReport,
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      from: 'bot',
      text: `Halo! Ini *AdaKok WhatsApp Companion*.\nKetik order slang (*"laku 2 kopi susu"*), cek stok, atau tes *RBAC* (*"kas berapa?"*).`,
      time: nowTime(),
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  function pushMsg(from, text) {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, from, text, time: nowTime() },
    ]);
  }

  function toggleVoice() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      pushMsg('bot', 'Browser ini belum mendukung voice input (Web Speech API). Coba pakai Chrome atau Edge ya!');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'id-ID';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    let finalText = '';
    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += transcript;
        else interim += transcript;
      }
      setInput((finalText || interim).trim());
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => {
      setListening(false);
      if (finalText.trim()) {
        handleSend(finalText.trim());
      }
    };
    recognitionRef.current = recognition;
    recognition.start();
  }

  function handleSend(rawText) {
    const text = (rawText ?? input).trim();
    if (!text) return;
    setInput('');
    pushMsg('user', text);

    const result = processWhatsAppMessage({
      text,
      role,
      brand,
      allItems,
      menus,
      requests,
      purchaseOrders,
      cashAvailable,
      dueSoon,
      onlineEnabled,
      trustProgress,
      poLimit,
    });

    if (result.rbacBlockedLog) {
      onRbacBlocked?.(result.rbacBlockedLog);
    }

    if (result.orderActions?.length) {
      for (const oa of result.orderActions) {
        const outcome = onExecuteOrder?.(oa.menu.id, oa.action, oa.count);
        if (outcome) {
          const bomText = outcome.deductions
            .map((d) => `• ${d.name}: −${formatQty(d.deducted)} ${d.unit} (sisa ~${formatQty(d.afterQty)})`)
            .join('\n');
          const lines = [
            `[OK] *${oa.action === 'gofood' ? 'GoFood' : 'Dine-in'}* tercatat: *${oa.count}× ${oa.menu.name}*`,
            bomText || '• Menu belum memiliki resep BOM.',
            `Sisa porsi: *${outcome.nextPortions}*`,
          ];
          if (outcome.autoPaused) {
            lines.push(`[Auto-Paused] *GoFood Auto-Paused!* Sisa porsi diamankan untuk buffer Dine-in.`);
          }
          if (outcome.newDrafts?.length) {
            lines.push(
              `[Draft PO] *+${outcome.newDrafts.length} Draft PO* otomatis dibuat (${outcome.newDrafts
                .map((d) => d.name)
                .join(', ')}).`
            );
          }
          pushMsg('bot', lines.join('\n'));
        }
      }
      return;
    }

    if (result.reply) {
      pushMsg('bot', result.reply);
    }

    if (result.openReportTab && onOpenReport) {
      onOpenReport(result.openReportTab);
    }
  }

  const topReq = requests[0] || null;
  const isOwner = role === 'owner';

  return (
    <>
      {open && (
        <div className="fixed inset-x-3 bottom-[130px] md:inset-x-auto md:bottom-20 md:right-5 z-50 md:w-[390px] h-[min(520px,calc(100dvh-150px))] md:h-[540px] md:max-h-[78vh] rounded-[26px] bg-[#FAF4EE] dark:bg-[#18120E] border border-[#E6DCD3] dark:border-[#3A2E26] shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#1F8A5B] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <p className="text-[15px] font-bold leading-tight truncate">
                AdaKok WA · {brand?.brandName || 'Outlet'}
              </p>
              <p className="text-[11px] text-white/85">
                Live Firestore · Role: <b>{isOwner ? 'Pemilik' : 'Karyawan'}</b>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup WA Companion"
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            >
              <Icon name="close" size={15} />
            </button>
          </div>

          {/* Pinned Tier 2 Approval Strip */}
          {topReq && (
            <div className="bg-white dark:bg-[#241B16] border-b border-[#EFE6DE] dark:border-[#3A2E26] px-3.5 py-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#F96666]">
                    Tier 2 Approval · {requests.length} antrean
                  </p>
                  <p className="text-[13px] font-bold text-[#23150C] dark:text-[#FBF1E8] truncate">
                    {topReq.name} · +{topReq.qty} {topReq.unit}
                    {isOwner ? ` (${formatRupiah((topReq.unitCost || 0) * topReq.qty)})` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    onApproveRequest(topReq);
                    pushMsg(
                      'bot',
                      isOwner
                        ? `[OK] PO *${topReq.name}* disetujui & tercatat di Audit Trail.`
                        : `[RBAC Ditolak] *Akses Ditolak (RBAC):* hanya Pemilik yang dapat menyetujui PO Tier 2.`
                    );
                  }}
                  className="px-3 py-1 rounded-full bg-[#1F8A5B] text-white text-[12px] font-bold cursor-pointer hover:bg-[#18734B]"
                >
                  Setuju
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateRequestQty(topReq.id, topReq.qty + 1)}
                  className="px-2.5 py-1 rounded-full bg-[#FAF4EE] dark:bg-[#332721] text-[#532F0E] dark:text-[#FBF1E8] text-[12px] font-bold cursor-pointer border border-[#E5DAD0] dark:border-[#3E3129]"
                >
                  +1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDismissRequest(topReq.id);
                    pushMsg('bot', `Draf PO *${topReq.name}* ditolak/dihapus.`);
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#F96666]/15 text-[#F96666] text-[12px] font-bold cursor-pointer"
                >
                  Tolak
                </button>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3 flex flex-col gap-2.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-[16px] px-3.5 py-2 text-[13px] leading-relaxed whitespace-pre-line shadow-sm ${
                  m.from === 'user'
                    ? 'self-end bg-[#DCF8C6] dark:bg-[#234B37] text-[#1A2E1A] dark:text-[#EFFDF5] rounded-br-[4px]'
                    : 'self-start bg-white dark:bg-[#261D18] text-[#23150C] dark:text-[#FBF1E8] border border-[#EFE6DE] dark:border-[#3A2E26] rounded-bl-[4px]'
                }`}
              >
                {renderBoldText(m.text)}
                <span className="block text-[10px] opacity-55 text-right mt-1 tabular-nums">
                  {m.time}
                </span>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-3 py-2 border-t border-[#EFE6DE] dark:border-[#3A2E26] bg-white/60 dark:bg-[#201813]/70 shrink-0">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-white dark:bg-[#2A211C] border border-[#E6DCD3] dark:border-[#3A2E26] text-[11px] font-bold text-[#532F0E] dark:text-[#FBF1E8] hover:border-[#1F8A5B] cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 p-2.5 bg-white dark:bg-[#201813] border-t border-[#EFE6DE] dark:border-[#3A2E26] shrink-0"
          >
            <button
              type="button"
              onClick={toggleVoice}
              title={listening ? 'Berhenti merekam' : 'Perintah suara (Bahasa Indonesia)'}
              aria-label={listening ? 'Berhenti merekam' : 'Perintah suara'}
              className={`w-[40px] h-[40px] rounded-full flex items-center justify-center cursor-pointer transition-all shrink-0 ${
                listening
                  ? 'bg-[#F96666] text-white animate-pulse'
                  : 'bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E] dark:text-[#FBF1E8] hover:bg-[#F9AD66]/35'
              }`}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" x2="12" y1="19" y2="22" />
              </svg>
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? 'Mendengarkan…' : 'Ketik / bicara order…'}
              className="flex-1 min-w-0 h-[40px] px-3.5 rounded-full bg-[#F5F5F5] dark:bg-[#16110E] text-[16px] sm:text-[13px] text-[#23150C] dark:text-[#FBF1E8] focus:outline-none focus:ring-2 focus:ring-[#1F8A5B]/40"
            />
            <button
              type="submit"
              className="h-[40px] px-4 rounded-full bg-[#1F8A5B] text-white text-[13px] font-bold cursor-pointer hover:bg-[#18734B] shrink-0"
            >
              Kirim
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-[76px] md:bottom-5 right-3.5 md:right-5 z-40 h-[46px] md:h-[52px] px-3.5 md:px-4 rounded-full bg-[#1F8A5B] hover:bg-[#18734B] text-white font-bold shadow-xl flex items-center gap-2 md:gap-2.5 cursor-pointer transition-transform active:scale-95"
        aria-label="Buka WhatsApp Companion"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.04 2a9.94 9.94 0 0 0-8.52 15.07L2 22l5.08-1.48A9.95 9.95 0 1 0 12.04 2Zm0 18.18a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.01.88.8-2.94-.2-.31a8.22 8.22 0 1 1 6.89 3.69Zm4.51-6.16c-.25-.12-1.46-.72-1.69-.8s-.39-.12-.55.12-.64.8-.78.97-.29.18-.54.06a6.72 6.72 0 0 1-1.98-1.22 7.45 7.45 0 0 1-1.37-1.71c-.14-.25 0-.38.11-.5s.25-.29.37-.43a1.7 1.7 0 0 0 .25-.41.46.46 0 0 0-.02-.43c-.06-.12-.55-1.33-.76-1.82s-.4-.41-.55-.42h-.47a.9.9 0 0 0-.66.31 2.75 2.75 0 0 0-.86 2.05 4.78 4.78 0 0 0 1 2.54 10.95 10.95 0 0 0 4.21 3.72 14.2 14.2 0 0 0 1.4.52 3.36 3.36 0 0 0 1.54.1 2.53 2.53 0 0 0 1.66-1.17 2.06 2.06 0 0 0 .14-1.17c-.05-.1-.22-.16-.47-.29Z" />
        </svg>
        <span className="text-[13px] sm:hidden">WA</span><span className="hidden sm:inline text-[14px]">WA Companion</span>
        {requests.length > 0 && (
          <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-[#F96666] text-white text-[11px] font-bold flex items-center justify-center">
            {requests.length}
          </span>
        )}
      </button>
    </>
  );
}
