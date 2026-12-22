import React from 'react';
import ProductArtwork from './ProductArtwork';
import { formatQty, getStockLevel } from '../data/inventory';
import { getEffectiveExpiryDays } from '../utils/poEngine';

const CARD_STYLES = {
  critical: {
    bg: 'bg-[#F96666]',
    title: 'text-white',
    brand: 'text-white/85',
    badgeText: 'text-white',
  },
  warning: {
    bg: 'bg-[#F8C465]',
    title: 'text-[#532F0E]',
    brand: 'text-[#532F0E]/85',
    badgeText: 'text-white',
  },
  normal: {
    bg: 'bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] card-elevated',
    title: 'text-[#532F0E] dark:text-[#FBF1E8]',
    brand: 'text-[#532F0E]/75 dark:text-[#F2DEC9]/70',
    badgeText: 'text-[#532F0E] dark:text-[#FBF1E8]',
  },
};

export default function StockCard({ item, cardWidth = 320, onSelect }) {
  const level = getStockLevel(item);
  const styles = CARD_STYLES[level];
  const isWide = cardWidth >= 380;
  const expiryDays = getEffectiveExpiryDays(item);
  const showFefoBadge = (item.quantity || 0) > 0 && expiryDays <= 4;

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      style={{ width: `${cardWidth}px` }}
      className="group relative h-[204px] shrink-0 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F96666] rounded-[24px]"
    >
      {/* Card base rectangle anchored at y=60 (144px tall) */}
      <div
        className={`absolute bottom-0 left-0 right-0 h-[144px] rounded-[24px] transition-transform duration-200 group-hover:-translate-y-1 ${styles.bg}`}
      />

      {/* Overlapping Product Artwork with bottom alpha gradient mask */}
      <div
        className={`product-mask-fade absolute top-0 right-2 h-[204px] flex items-end justify-end pointer-events-none transition-transform duration-200 group-hover:-translate-y-2 ${
          isWide ? 'w-[208px]' : 'w-[172px]'
        }`}
      >
        <ProductArtwork type={item.artwork} />
      </div>

      {/* Text Content on the left */}
      <div className="absolute bottom-0 left-0 h-[144px] px-6 py-5 flex flex-col justify-start z-10 pointer-events-none max-w-[60%]">
        {showFefoBadge && (
          <span className="self-start mb-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F8C465] text-[#532F0E] shadow-sm">
            FEFO · {expiryDays}d
          </span>
        )}
        <h3
          className={`font-bold leading-[1.08] whitespace-pre-line text-[22px] ${styles.title}`}
        >
          {item.name}
        </h3>
        <p
          className={`mt-1.5 font-normal leading-tight text-[20px] ${styles.brand}`}
        >
          {item.brand}
        </p>
      </div>

      {/* Bottom-right stock badge */}
      <div
        className={`absolute bottom-0 right-0 h-[48px] min-w-[108px] px-4 rounded-tl-[24px] rounded-br-[24px] bg-[#F9AD66]/20 backdrop-blur-[2px] flex items-center justify-center z-10 pointer-events-none ${styles.badgeText}`}
      >
        <span className="text-[20px] font-bold leading-none whitespace-nowrap">
          ~{formatQty(item.quantity)} left
        </span>
      </div>
    </button>
  );
}
