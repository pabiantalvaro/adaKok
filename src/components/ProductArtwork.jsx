import React from 'react';
import richMilkImg from '../assets/stocks/diamond rich-milk.png';
import oatsideImg from '../assets/stocks/oatside oat-milk.png';
import segitigaBiruImg from '../assets/stocks/bogasari segitiga-biru.png';
import cakraKembarImg from '../assets/stocks/bogasari cakra-kembar.png';
import kunciBiruImg from '../assets/stocks/bogasari kunci-biru.png';
import timelessImg from '../assets/stocks/hayati timeless.png';
import watermelonCandyImg from '../assets/stocks/hayati watermelon-candy.png';

const PRODUCT_IMAGES = {
  'rich-milk': { src: richMilkImg, alt: 'Diamond Rich Milk' },
  oatside: { src: oatsideImg, alt: 'Oatside Oat Milk' },
  'segitiga-biru': { src: segitigaBiruImg, alt: 'Bogasari Segitiga Biru' },
  'cakra-kembar': { src: cakraKembarImg, alt: 'Bogasari Cakra Kembar' },
  'kunci-biru': { src: kunciBiruImg, alt: 'Bogasari Kunci Biru' },
  timeless: { src: timelessImg, alt: 'Hayati Timeless' },
  'watermelon-candy': { src: watermelonCandyImg, alt: 'Hayati Watermelon Candy' },
};

export default function ProductArtwork({ type }) {
  const image = PRODUCT_IMAGES[type];

  if (image) {
    return (
      <img
        src={image.src}
        alt={image.alt}
        draggable={false}
        className="w-full h-full object-contain object-bottom drop-shadow-md select-none"
      />
    );
  }

  if (type === 'matcha') {
    return (
      <svg viewBox="0 0 160 214" className="w-full h-full drop-shadow-md" fill="none">
        <rect x="40" y="54" width="80" height="128" rx="10" fill="#4E7A44" />
        <rect x="34" y="42" width="92" height="22" rx="6" fill="#3B6133" />
        <rect x="48" y="88" width="64" height="58" rx="6" fill="#EBF2E4" />
        <text x="80" y="114" textAnchor="middle" fill="#2E4D27" fontSize="13" fontWeight="800" fontFamily="sans-serif">
          MATCHA
        </text>
        <text x="80" y="130" textAnchor="middle" fill="#4E7A44" fontSize="8" fontWeight="700" fontFamily="sans-serif">
          CEREMONIAL
        </text>
      </svg>
    );
  }

  if (type === 'hojicha') {
    return (
      <svg viewBox="0 0 160 214" className="w-full h-full drop-shadow-md" fill="none">
        <rect x="40" y="54" width="80" height="128" rx="10" fill="#7D5A3B" />
        <rect x="34" y="42" width="92" height="22" rx="6" fill="#63452C" />
        <rect x="48" y="88" width="64" height="58" rx="6" fill="#F5ECE1" />
        <text x="80" y="114" textAnchor="middle" fill="#4F351F" fontSize="12" fontWeight="800" fontFamily="sans-serif">
          HOJICHA
        </text>
        <text x="80" y="130" textAnchor="middle" fill="#7D5A3B" fontSize="8" fontWeight="700" fontFamily="sans-serif">
          ROASTED TEA
        </text>
      </svg>
    );
  }

  if (type === 'syrup') {
    return (
      <svg viewBox="0 0 160 214" className="w-full h-full drop-shadow-md" fill="none">
        <rect x="70" y="18" width="20" height="32" rx="4" fill="#3D2618" />
        <path d="M66 50H94L108 82V182C108 190 102 196 94 196H66C58 196 52 190 52 182V82L66 50Z" fill="#C97F3A" />
        <rect x="56" y="102" width="48" height="56" rx="4" fill="#FFF7EC" />
        <text x="80" y="128" textAnchor="middle" fill="#532F0E" fontSize="10" fontWeight="800" fontFamily="sans-serif">
          SYRUP
        </text>
        <text x="80" y="142" textAnchor="middle" fill="#C97F3A" fontSize="7" fontWeight="700" fontFamily="sans-serif">
          BARISTA
        </text>
      </svg>
    );
  }

  if (type === 'sugar') {
    return (
      <svg viewBox="0 0 160 214" className="w-full h-full drop-shadow-md" fill="none">
        <path d="M36 44H124L132 186C132 192 127 196 122 196H38C33 196 28 192 28 186L36 44Z" fill="#E8D8C3" />
        <rect x="34" y="88" width="92" height="58" rx="6" fill="#6F4A2B" />
        <text x="80" y="116" textAnchor="middle" fill="#FFF7EC" fontSize="12" fontWeight="800" fontFamily="sans-serif">
          SUGAR
        </text>
        <text x="80" y="132" textAnchor="middle" fill="#F9AD66" fontSize="8" fontWeight="700" fontFamily="sans-serif">
          BEVERAGE
        </text>
      </svg>
    );
  }

  if (type === 'cocoa') {
    return (
      <svg viewBox="0 0 160 214" className="w-full h-full drop-shadow-md" fill="none">
        <rect x="38" y="54" width="84" height="132" rx="10" fill="#4A2B1D" />
        <rect x="32" y="42" width="96" height="22" rx="6" fill="#361E13" />
        <rect x="46" y="92" width="68" height="54" rx="6" fill="#F4E3D7" />
        <text x="80" y="118" textAnchor="middle" fill="#361E13" fontSize="12" fontWeight="800" fontFamily="sans-serif">
          COCOA
        </text>
        <text x="80" y="133" textAnchor="middle" fill="#8C5336" fontSize="8" fontWeight="700" fontFamily="sans-serif">
          DUTCHED
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 214" className="w-full h-full drop-shadow-sm" fill="none">
      <ellipse cx="78" cy="140" rx="54" ry="28" fill="#D5B895" />
      <ellipse cx="60" cy="120" rx="22" ry="28" fill="#F2D7B6" />
      <ellipse cx="96" cy="116" rx="22" ry="28" fill="#EAC8A0" />
      <ellipse cx="78" cy="134" rx="22" ry="27" fill="#F7E3CA" />
    </svg>
  );
}
