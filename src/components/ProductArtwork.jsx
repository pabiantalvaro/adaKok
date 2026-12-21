import React from 'react';
import richMilkImg from '../assets/diamond rich-milk.png';
import oatsideImg from '../assets/oatside oat-milk.png';
import segitigaBiruImg from '../assets/bogasari segitiga-biru.png';
import cakraKembarImg from '../assets/bogasari cakra-kembar.png';
import kunciBiruImg from '../assets/bogasari kunci-biru.png';
import timelessImg from '../assets/hayati timeless.png';
import watermelonCandyImg from '../assets/hayati watermelon-candy.png';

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

  return (
    <svg viewBox="0 0 160 214" className="w-full h-full drop-shadow-sm" fill="none">
      <ellipse cx="78" cy="140" rx="54" ry="28" fill="#D5B895" />
      <ellipse cx="60" cy="120" rx="22" ry="28" fill="#F2D7B6" />
      <ellipse cx="96" cy="116" rx="22" ry="28" fill="#EAC8A0" />
      <ellipse cx="78" cy="134" rx="22" ry="27" fill="#F7E3CA" />
    </svg>
  );
}
