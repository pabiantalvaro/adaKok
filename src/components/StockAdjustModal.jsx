import React, { useEffect, useState } from 'react';
import { formatQty, getStockLevel } from '../data/inventory';
import { getEffectiveExpiryDays } from '../utils/poEngine';
import ProductArtwork from './ProductArtwork';
import { Icon } from './Icon';

export default function StockAdjustModal({
  item,
  isOwner = true,
  onClose,
  onAdjust,
  onRequestRestock,
  onSaveStock,
  onDeleteStock,
}) {
  const [editing, setEditing] = useState(false);
  const [unitCost, setUnitCost] = useState('0');
  const [supplier, setSupplier] = useState('');
  const [lowThreshold, setLowThreshold] = useState('2');
  const [expiryDays, setExpiryDays] = useState('14');

  useEffect(() => {
    if (!item) return;
    setEditing(false);
    setUnitCost(String(item.unitCost ?? 0));
    setSupplier(item.supplier || '');
    setLowThreshold(String(item.lowThreshold ?? 2));
    setExpiryDays(String(getEffectiveExpiryDays(item)));
  }, [item]);

  if (!item) return null;
  const level = getStockLevel(item);
  const displayName = item.name.replace('\n', ' ');

  function handleSaveDetails(e) {
    e.preventDefault();
    onSaveStock?.(item.id, {
      unitCost: Math.max(0, Number(unitCost) || 0),
      supplier: supplier.trim() || 'Preferred Supplier',
      lowThreshold: Math.max(0, Number(lowThreshold) || 0),
      expiryDays: Math.max(0, Number(expiryDays) || 0),
    });
    setEditing(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#241C17] rounded-t-[28px] sm:rounded-[28px] w-full max-w-[420px] max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl border border-[#EFECEC] dark:border-[#3E3129]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-[72px] h-[88px] rounded-[16px] bg-[#F5F5F5] dark:bg-[#31251F] p-1 shrink-0">
              <ProductArtwork type={item.artwork} />
            </div>
            <div>
              <span
                className={`inline-block text-[12px] font-bold px-2.5 py-0.5 rounded-full mb-1 ${
                  level === 'critical'
                    ? 'bg-[#F96666] text-white'
                    : level === 'warning'
                    ? 'bg-[#F8C465] text-[#532F0E]'
                    : 'bg-[#F5F5F5] dark:bg-[#31251F] text-[#532F0E] dark:text-[#FBF1E8]'
                }`}
              >
                {level === 'critical' ? 'Low stock' : level === 'warning' ? 'Running low' : 'In stock'}
              </span>
              <h3 className="text-[26px] font-bold text-[#532F0E] dark:text-[#FBF1E8] leading-tight">
                {displayName}
              </h3>
              <p className="text-[18px] text-[#532F0E]/75 dark:text-[#F2DEC9]/70">{item.brand}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F5F5F5] dark:bg-[#31251F] text-[#532F0E] dark:text-[#FBF1E8] flex items-center justify-center cursor-pointer hover:bg-[#EAEAEA] dark:hover:bg-[#3E3129]"
            aria-label="Close"
          >
            <Icon name="close" size={14} />
          </button>
        </div>

        {/* Quantity Controls */}
        <div className="mt-6 flex items-center justify-between bg-[#F5F5F5] dark:bg-[#31251F] rounded-[20px] px-4 py-3">
          <button
            type="button"
            onClick={() => onAdjust(item.id, -0.5)}
            className="w-11 h-11 rounded-full bg-white dark:bg-[#241C17] text-[#532F0E] dark:text-[#FBF1E8] text-[24px] font-bold shadow-sm cursor-pointer hover:bg-[#F9AD66]/30"
          >
            −
          </button>
          <div className="text-center">
            <div className="text-[30px] font-bold text-[#532F0E] dark:text-[#FBF1E8] leading-none">
              ~{formatQty(item.quantity)}
            </div>
            <div className="text-[14px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
              {item.unit} left
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAdjust(item.id, 0.5)}
            className="w-11 h-11 rounded-full bg-white dark:bg-[#241C17] text-[#532F0E] dark:text-[#FBF1E8] text-[24px] font-bold shadow-sm cursor-pointer hover:bg-[#F9AD66]/30"
          >
            +
          </button>
        </div>

        {/* Quick actions */}
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={() => {
              onRequestRestock(item);
              onClose();
            }}
            className="flex-1 h-[48px] rounded-[120px] bg-[#F96666] text-white text-[16px] font-bold cursor-pointer hover:bg-[#f05252] transition-colors"
          >
            Request restock
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-[48px] px-5 rounded-[120px] bg-[#F9AD66]/35 text-[#532F0E] dark:text-[#FBF1E8] text-[16px] font-normal cursor-pointer hover:bg-[#F9AD66]/55 transition-colors"
          >
            Done
          </button>
        </div>

        {/* Owner Edit & FEFO Details */}
        {isOwner && (onSaveStock || onDeleteStock) && (
          <div className="mt-4 pt-4 border-t border-[#EFECEC] dark:border-[#3E3129]">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex items-center gap-1 text-[13px] font-bold text-[#F96666] cursor-pointer hover:underline"
            >
              {editing ? (
                <>
                  <span>Tutup detail &amp; FEFO</span>
                  <Icon name="chevron-up" size={14} />
                </>
              ) : (
                <>
                  <span>Edit detail &amp; FEFO (Pemilik)</span>
                  <Icon name="chevron-down" size={14} />
                </>
              )}
            </button>

            {editing && (
              <form onSubmit={handleSaveDetails} className="mt-3 flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
                      Unit Cost (Rp)
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={unitCost}
                      onChange={(e) => setUnitCost(e.target.value)}
                      className="h-[38px] px-3 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[13px] text-[#532F0E] dark:text-[#FBF1E8]"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
                      Masa Simpan (hari)
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={expiryDays}
                      onChange={(e) => setExpiryDays(e.target.value)}
                      className="h-[38px] px-3 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[13px] text-[#532F0E] dark:text-[#FBF1E8]"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
                      Supplier
                    </span>
                    <input
                      type="text"
                      value={supplier}
                      onChange={(e) => setSupplier(e.target.value)}
                      className="h-[38px] px-3 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[13px] text-[#532F0E] dark:text-[#FBF1E8]"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
                      Low Threshold
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={lowThreshold}
                      onChange={(e) => setLowThreshold(e.target.value)}
                      className="h-[38px] px-3 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[13px] text-[#532F0E] dark:text-[#FBF1E8]"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 h-[38px] rounded-[120px] bg-[#532F0E] dark:bg-[#F9AD66] text-white dark:text-[#16110E] text-[13px] font-bold cursor-pointer"
                  >
                    Save details
                  </button>
                  {onDeleteStock && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteStock(item.id);
                        onClose();
                      }}
                      className="h-[38px] px-4 rounded-[120px] text-[#F96666] bg-[#F96666]/10 text-[13px] font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
