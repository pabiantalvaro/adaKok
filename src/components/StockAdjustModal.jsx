import React from 'react';
import { formatQty, getStockLevel } from '../data/inventory';
import ProductArtwork from './ProductArtwork';

export default function StockAdjustModal({ item, onClose, onAdjust, onRequestRestock }) {
  if (!item) return null;
  const level = getStockLevel(item);
  const displayName = item.name.replace('\n', ' ');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#241C17] rounded-[28px] w-full max-w-[400px] p-6 shadow-xl border border-[#EFECEC] dark:border-[#3E3129]"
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
              <h3 className="text-[26px] font-bold text-[#532F0E] dark:text-[#FBF1E8] leading-tight">{displayName}</h3>
              <p className="text-[18px] text-[#532F0E]/75 dark:text-[#F2DEC9]/70">{item.brand}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F5F5F5] dark:bg-[#31251F] text-[#532F0E] dark:text-[#FBF1E8] flex items-center justify-center cursor-pointer hover:bg-[#EAEAEA] dark:hover:bg-[#3E3129]"
            aria-label="Close"
          >
            ✕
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
            <div className="text-[14px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">{item.unit} left</div>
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
            className="flex-1 h-[48px] rounded-[120px] bg-[#F96666] text-white text-[18px] font-bold cursor-pointer hover:bg-[#f05252] transition-colors"
          >
            Request restock
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-[48px] px-5 rounded-[120px] bg-[#F9AD66]/35 text-[#532F0E] dark:text-[#FBF1E8] text-[18px] font-normal cursor-pointer hover:bg-[#F9AD66]/55 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
