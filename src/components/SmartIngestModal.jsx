import React, { useEffect, useState } from 'react';
import { formatQty } from '../data/inventory';
import { round3 } from '../utils/poEngine';
import { Icon } from './Icon';

function findBestStock(name, allItems) {
  const q = name.trim().toLowerCase();
  if (!q) return null;
  return (
    allItems.find((i) => i.name.replace('\n', ' ').toLowerCase() === q) ||
    allItems.find((i) => i.name.replace('\n', ' ').toLowerCase().includes(q)) ||
    allItems.find((i) => q.split(/\s+/).some((w) => w.length >= 4 && i.name.toLowerCase().includes(w))) ||
    null
  );
}

function findBestMenu(name, menus) {
  const q = name.trim().toLowerCase();
  if (!q) return null;
  return (
    menus.find((m) => m.name.toLowerCase() === q) ||
    menus.find((m) => m.name.toLowerCase().includes(q)) ||
    menus.find((m) => q.split(/\s+/).some((w) => w.length >= 4 && m.name.toLowerCase().includes(w))) ||
    null
  );
}

export default function SmartIngestModal({
  open,
  initialMode = 'receipt',
  onClose,
  allItems = [],
  menus = [],
  onApplyReceipt,
  onApplyPosOrders,
}) {
  const [mode, setMode] = useState(initialMode);
  const [rawText, setRawText] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [receiptRows, setReceiptRows] = useState([]);
  const [posRows, setPosRows] = useState([]);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setRawText('');
      setImagePreview(null);
      setReceiptRows([]);
      setPosRows([]);
    }
  }, [open, initialMode]);

  if (!open) return null;

  function parseReceipt(text) {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const parsed = lines.map((line, idx) => {
      const parts = line.split(/[,;\t|]+/).map((p) => p.trim());
      const name = parts[0] || '';
      const qty = Math.max(0.1, Number(parts[1]) || 1);
      const match = findBestStock(name, allItems);
      return {
        key: `${idx}-${Date.now()}`,
        rawName: name,
        stockId: match?.id || '',
        qty,
        confidence: match ? 'High' : 'Review',
      };
    });
    setReceiptRows(parsed);
  }

  function parsePosCsv(text) {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const parsed = lines.map((line, idx) => {
      const parts = line.split(/[,;\t|]+/).map((p) => p.trim());
      const name = parts[0] || '';
      const qty = Math.max(1, Math.round(Number(parts[1]) || 1));
      const chRaw = (parts[2] || '').toLowerCase();
      const action = /gofood|ojol|online|grab|shopee/.test(chRaw) ? 'gofood' : 'dinein';
      const match = findBestMenu(name, menus);
      return {
        key: `${idx}-${Date.now()}`,
        rawName: name,
        menuId: match?.id || '',
        qty,
        action,
        confidence: match ? 'High' : 'Review',
      };
    });
    setPosRows(parsed);
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(String(reader.result));
        // OCR extraction preview stub using matched pantry staples
        const sample = allItems
          .slice(0, 3)
          .map((it, idx) => `${it.name.replace('\n', ' ')}, ${idx === 0 ? 6 : 4}`)
          .join('\n');
        setRawText(sample);
        parseReceipt(sample);
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        setRawText(text);
        if (mode === 'receipt') parseReceipt(text);
        else parsePosCsv(text);
      };
      reader.readAsText(file);
    }
    e.target.value = '';
  }

  function loadSampleReceipt() {
    const sample = allItems.length
      ? allItems
          .slice(0, 3)
          .map((it, idx) => `${it.name.replace('\n', ' ')}, ${idx === 0 ? 6 : 4}`)
          .join('\n')
      : 'Rich Milk 1L, 6\nOat Milk 1L, 4';
    setRawText(sample);
    parseReceipt(sample);
  }

  function loadSampleCsv() {
    const sample = menus.length
      ? menus
          .slice(0, 3)
          .map((m, idx) => `${m.name}, ${idx === 0 ? 2 : 1}, ${idx % 2 === 0 ? 'gofood' : 'dinein'}`)
          .join('\n')
      : 'Es Kopi Susu andbrew, 2, gofood\nOat Latte, 1, dinein';
    setRawText(sample);
    parsePosCsv(sample);
  }

  function handleConfirmReceipt() {
    const valid = receiptRows.filter((r) => r.stockId && r.qty > 0);
    if (!valid.length) return;
    const updates = valid.map((r) => {
      const stock = allItems.find((i) => i.id === r.stockId);
      return {
        id: r.stockId,
        name: stock ? stock.name.replace('\n', ' ') : r.rawName,
        added: r.qty,
        quantity: round3((stock?.quantity || 0) + r.qty),
        unit: stock?.unit || '',
      };
    });
    onApplyReceipt?.(updates);
    onClose();
  }

  function handleConfirmPos() {
    const valid = posRows.filter((r) => r.menuId && r.qty > 0);
    if (!valid.length) return;
    onApplyPosOrders?.(valid);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[3px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[680px] max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[26px] font-bold text-[#23150C] dark:text-[#FBF1E8] leading-tight">
              Scan Nota &amp; Impor CSV POS
            </h3>
            <p className="text-[13px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
              Preview &amp; verifikasi sebelum disimpan ke Firestore (Vision OCR demo + parser CSV lokal).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-[#FAF4EE] dark:bg-[#332721] text-[#532F0E] dark:text-[#FBF1E8] flex items-center justify-center cursor-pointer"
          >
            <Icon name="close" size={14} />
          </button>
        </div>

        {/* Mode toggle */}
        <div className="grid grid-cols-2 bg-[#F5F5F5] dark:bg-[#16110E] p-1 rounded-[16px]">
          <button
            type="button"
            onClick={() => {
              setMode('receipt');
              setReceiptRows([]);
            }}
            className={`py-2 rounded-[12px] text-[13px] font-bold cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 ${
              mode === 'receipt' ? 'bg-[#F96666] text-white' : 'text-[#532F0E]/75 dark:text-[#F2DEC9]/75'
            }`}
          >
            <Icon name="box" size={15} />
            <span>Nota Barang Masuk (Restock)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('pos');
              setPosRows([]);
            }}
            className={`py-2 rounded-[12px] text-[13px] font-bold cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 ${
              mode === 'pos' ? 'bg-[#F96666] text-white' : 'text-[#532F0E]/75 dark:text-[#F2DEC9]/75'
            }`}
          >
            <Icon name="receipt" size={15} />
            <span>Impor CSV Penjualan POS / GoFood</span>
          </button>
        </div>

        {/* Upload / Paste controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="h-[38px] px-4 rounded-full bg-[#F96666] text-white text-[13px] font-bold flex items-center cursor-pointer hover:bg-[#f05252]">
            {mode === 'receipt' ? 'Upload Foto / CSV' : 'Upload File CSV'}
            <input
              type="file"
              accept={mode === 'receipt' ? 'image/*,.csv,.txt' : '.csv,.txt'}
              onChange={handleFile}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={mode === 'receipt' ? loadSampleReceipt : loadSampleCsv}
            className="h-[38px] px-4 rounded-full bg-[#F9AD66]/30 text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer hover:bg-[#F9AD66]/50"
          >
            {mode === 'receipt' ? 'Muat Contoh Nota Supplier' : 'Muat Contoh CSV GoFood'}
          </button>
          <button
            type="button"
            onClick={() => (mode === 'receipt' ? parseReceipt(rawText) : parsePosCsv(rawText))}
            className="h-[38px] px-4 rounded-full bg-[#FAF4EE] dark:bg-[#2B211B] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer"
          >
            Proses Teks
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {imagePreview && mode === 'receipt' && (
            <img
              src={imagePreview}
              alt="Preview nota"
              className="md:col-span-4 w-full h-[140px] object-cover rounded-[16px] border border-[#EFE6DE] dark:border-[#3A2E26]"
            />
          )}
          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={
              mode === 'receipt'
                ? 'Tempel baris nota (nama, qty):\nRich Milk 1L, 6\nOat Milk 1L, 4'
                : 'Tempel baris CSV (menu, qty, channel):\nEs Kopi Susu andbrew, 3, gofood\nOat Latte, 2, dinein'
            }
            className={`${
              imagePreview && mode === 'receipt' ? 'md:col-span-8' : 'md:col-span-12'
            } w-full rounded-[16px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] p-3 text-[13px] text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666] font-mono`}
          />
        </div>

        {/* Verification preview table */}
        {mode === 'receipt' && receiptRows.length > 0 && (
          <div className="rounded-[18px] border border-[#EFE6DE] dark:border-[#3A2E26] overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead className="bg-[#FAF4EE] dark:bg-[#2A201A]">
                <tr>
                  <th className="py-2 px-3">Item di Nota</th>
                  <th className="py-2 px-3">Cocok ke Stok</th>
                  <th className="py-2 px-3">Qty +</th>
                  <th className="py-2 px-3">Preview</th>
                </tr>
              </thead>
              <tbody>
                {receiptRows.map((row, idx) => {
                  const st = allItems.find((i) => i.id === row.stockId);
                  return (
                    <tr key={row.key} className="border-t border-[#F2EAE2] dark:border-[#2E241E]">
                      <td className="py-2 px-3">
                        <span className="font-bold">{row.rawName}</span>
                        <span
                          className={`ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                            row.stockId
                              ? 'bg-[#1F8A5B]/15 text-[#1F8A5B] dark:text-emerald-400'
                              : 'bg-[#F8C465] text-[#532F0E]'
                          }`}
                        >
                          {row.stockId ? 'High' : 'Review'}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <select
                          value={row.stockId}
                          onChange={(e) =>
                            setReceiptRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, stockId: e.target.value } : r))
                            )
                          }
                          className="h-[32px] pl-2 pr-8 rounded-[8px] bg-[#FAF4EE] dark:bg-[#16110E] text-[12px]"
                        >
                          <option value="">-- Pilih stok --</option>
                          {allItems.map((it) => (
                            <option key={it.id} value={it.id}>
                              {it.name.replace('\n', ' ')} ({it.unit})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          min="0.1"
                          step="any"
                          value={row.qty}
                          onChange={(e) =>
                            setReceiptRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, qty: Math.max(0.1, Number(e.target.value) || 0.1) } : r
                              )
                            )
                          }
                          className="w-[64px] h-[32px] px-2 rounded-[8px] bg-[#FAF4EE] dark:bg-[#16110E] text-right font-bold"
                        />
                      </td>
                      <td className="py-2 px-3 tabular-nums text-[12px]">
                        {st ? `${formatQty(st.quantity)} → ${formatQty(round3(st.quantity + row.qty))} ${st.unit}` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {mode === 'pos' && posRows.length > 0 && (
          <div className="rounded-[18px] border border-[#EFE6DE] dark:border-[#3A2E26] overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead className="bg-[#FAF4EE] dark:bg-[#2A201A]">
                <tr>
                  <th className="py-2 px-3">Menu CSV</th>
                  <th className="py-2 px-3">Cocok ke Menu</th>
                  <th className="py-2 px-3">Qty</th>
                  <th className="py-2 px-3">Channel</th>
                </tr>
              </thead>
              <tbody>
                {posRows.map((row, idx) => (
                  <tr key={row.key} className="border-t border-[#F2EAE2] dark:border-[#2E241E]">
                    <td className="py-2 px-3 font-bold">{row.rawName}</td>
                    <td className="py-2 px-3">
                      <select
                        value={row.menuId}
                        onChange={(e) =>
                          setPosRows((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, menuId: e.target.value } : r))
                          )
                        }
                        className="h-[32px] pl-2 pr-8 rounded-[8px] bg-[#FAF4EE] dark:bg-[#16110E] text-[12px]"
                      >
                        <option value="">-- Pilih menu --</option>
                        {menus.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min="1"
                        value={row.qty}
                        onChange={(e) =>
                          setPosRows((prev) =>
                            prev.map((r, i) =>
                              i === idx ? { ...r, qty: Math.max(1, Number(e.target.value) || 1) } : r
                            )
                          )
                        }
                        className="w-[56px] h-[32px] px-2 rounded-[8px] bg-[#FAF4EE] dark:bg-[#16110E] text-right font-bold"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <select
                        value={row.action}
                        onChange={(e) =>
                          setPosRows((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, action: e.target.value } : r))
                          )
                        }
                        className="h-[32px] pl-2 pr-8 rounded-[8px] bg-[#FAF4EE] dark:bg-[#16110E] text-[12px]"
                      >
                        <option value="gofood">GoFood</option>
                        <option value="dinein">Dine-in</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex gap-2.5 pt-1">
          {mode === 'receipt' ? (
            <button
              type="button"
              disabled={!receiptRows.some((r) => r.stockId)}
              onClick={handleConfirmReceipt}
              className="flex-1 h-[46px] rounded-[120px] bg-[#1F8A5B] text-white text-[14px] font-bold cursor-pointer hover:bg-[#18734B] disabled:opacity-45"
            >
              Konfirmasi &amp; Tambah ke Firestore
            </button>
          ) : (
            <button
              type="button"
              disabled={!posRows.some((r) => r.menuId)}
              onClick={handleConfirmPos}
              className="flex-1 h-[46px] rounded-[120px] bg-[#F96666] text-white text-[14px] font-bold cursor-pointer hover:bg-[#f05252] disabled:opacity-45"
            >
              Konfirmasi &amp; Potong Stok BOM
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="h-[46px] px-5 rounded-[120px] bg-[#FAF4EE] dark:bg-[#332721] text-[#532F0E] dark:text-[#FBF1E8] text-[14px] cursor-pointer"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
