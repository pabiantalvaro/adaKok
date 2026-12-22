import React, { useEffect, useRef, useState } from 'react';
import { MENU_CATEGORIES, computeMaxPortions, formatRupiah } from '../data/inventory';
import { computeMenuMargin } from '../utils/poEngine';
import { Icon } from './Icon';

export default function MenuEditModal({
  menu,
  allItems = [],
  isOwner,
  onClose,
  onSave,
  onDelete,
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(MENU_CATEGORIES[0]);
  const [price, setPrice] = useState('0');
  const [portions, setPortions] = useState('0');
  const [buffer, setBuffer] = useState('0');
  const [onlineQuota, setOnlineQuota] = useState('0');
  const [imageUrl, setImageUrl] = useState('');
  const [recipe, setRecipe] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!menu) return;
    setName(menu.name || '');
    setCategory(menu.category || MENU_CATEGORIES[0]);
    setPrice(String(menu.price ?? 0));
    setPortions(String(menu.portions ?? 0));
    setBuffer(String(menu.buffer ?? 0));
    setOnlineQuota(String(menu.onlineQuota ?? 0));
    setImageUrl(menu.image || '');
    setRecipe(
      (menu.recipe || []).map((r) => ({
        stockId: r.stockId,
        qty: String(r.qty),
      }))
    );
  }, [menu]);

  if (!menu) return null;

  const previewRecipe = recipe
    .filter((r) => r.stockId && Number(r.qty) > 0)
    .map((r) => ({ stockId: r.stockId, qty: Number(r.qty) }));
  const maxFromStock = computeMaxPortions({ ...menu, recipe: previewRecipe }, allItems);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function addRecipeRow() {
    if (!allItems.length) return;
    setRecipe((prev) => [...prev, { stockId: allItems[0].id, qty: '0.05' }]);
  }

  function updateRecipeRow(idx, field, value) {
    setRecipe((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  }

  function removeRecipeRow(idx) {
    setRecipe((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!isOwner) {
      onClose();
      return;
    }
    const cleanRecipe = previewRecipe;
    const ingNames = cleanRecipe
      .map((r) => allItems.find((i) => i.id === r.stockId)?.name.replace('\n', ' '))
      .filter(Boolean);

    onSave({
      ...menu,
      name: name.trim() || menu.name,
      category,
      price: Math.max(0, Number(price) || 0),
      portions: Math.max(0, Number(portions) || 0),
      buffer: Math.max(0, Number(buffer) || 0),
      onlineQuota: Math.max(0, Number(onlineQuota) || 0),
      image: imageUrl.trim() || null,
      recipe: cleanRecipe,
      ingredient: ingNames.length ? ingNames.join(', ') : menu.ingredient,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3E3129] rounded-t-[28px] sm:rounded-[28px] w-full max-w-[520px] p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl flex flex-col gap-4 max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[26px] font-bold text-[#23150C] dark:text-[#FBF1E8] leading-tight">
              Edit Menu
            </h3>
            <p className="text-[13px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
              {isOwner
                ? `Update properties, image, and recipe · Stock allows ~${maxFromStock} porsi`
                : 'Read-only view (switch to Pemilik in Settings to edit)'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#FAF4EE] dark:bg-[#332721] text-[#532F0E] dark:text-[#FBF1E8] flex items-center justify-center cursor-pointer"
          >
            <Icon name="close" size={14} />
          </button>
        </div>

        {/* Image Attacher */}
        <div className="rounded-[18px] bg-[#FAF4EE] dark:bg-[#16110E] border border-dashed border-[#D9CBC0] dark:border-[#3E3129] p-4 flex flex-wrap items-center gap-4">
          <div className="w-20 h-20 rounded-[14px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] flex items-center justify-center overflow-hidden shrink-0">
            {imageUrl ? (
              <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-[11px] font-bold text-[#532F0E]/45 dark:text-[#F2DEC9]/40 text-center px-1">
                No image
              </span>
            )}
          </div>
          <div className="flex-1 min-w-[180px] flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                disabled={!isOwner}
              />
              <button
                type="button"
                disabled={!isOwner}
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-1.5 rounded-[120px] bg-[#F96666] text-white text-[12px] font-bold cursor-pointer hover:bg-[#f05252] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Upload image
              </button>
              {imageUrl && isOwner && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="px-3 py-1.5 rounded-[120px] bg-white dark:bg-[#2B211B] text-[#532F0E]/80 dark:text-[#F2DEC9]/80 text-[12px] font-bold cursor-pointer border border-[#E6DCD3] dark:border-[#3A2E26]"
                >
                  Remove
                </button>
              )}
            </div>
            <input
              type="text"
              value={imageUrl.startsWith('data:') ? '' : imageUrl}
              disabled={!isOwner}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder={
                imageUrl.startsWith('data:')
                  ? 'Local image attached (upload again to replace)'
                  : 'Paste URL or path (e.g. /menus/latte.png)'
              }
              className="h-[34px] px-3 rounded-[10px] bg-white dark:bg-[#201813] border border-[#E5DAD0] dark:border-[#3E3129] text-[12px] text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666] disabled:opacity-60"
            />
            <p className="text-[11px] text-[#532F0E]/55 dark:text-[#F2DEC9]/50 leading-snug">
              Tip: drop files in <code className="font-mono">public/menus/</code> and enter{' '}
              <code className="font-mono">/menus/file.png</code>
            </p>
          </div>
        </div>

        {/* Name & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Menu Name" value={name} onChange={setName} disabled={!isOwner} required />
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
              Category
            </span>
            <select
              value={category}
              disabled={!isOwner}
              onChange={(e) => setCategory(e.target.value)}
              className="h-[42px] px-3 rounded-[12px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[#532F0E] dark:text-[#FBF1E8] text-[14px] disabled:opacity-60"
            >
              {MENU_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Numbers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Input label="Price (Rp)" type="number" value={price} onChange={setPrice} disabled={!isOwner} />
          <Input label="Portions" type="number" value={portions} onChange={setPortions} disabled={!isOwner} />
          <Input label="Buffer" type="number" value={buffer} onChange={setBuffer} disabled={!isOwner} />
          <Input label="Online Quota" type="number" value={onlineQuota} onChange={setOnlineQuota} disabled={!isOwner} />
        </div>

        {/* Recipe (BOM) Editor */}
        <div className="pt-2 border-t border-[#EFE6DE] dark:border-[#3A2E26] flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#532F0E]/75 dark:text-[#F9AD66]">
              Recipe (BOM per portion)
            </span>
            {isOwner && (
              <button
                type="button"
                onClick={addRecipeRow}
                className="text-[12px] font-bold px-3 py-1 rounded-full bg-[#F9AD66]/25 text-[#532F0E] dark:text-[#FBF1E8] cursor-pointer hover:bg-[#F9AD66]/45"
              >
                + Ingredient
              </button>
            )}
          </div>
          {recipe.map((row, idx) => {
            const stock = allItems.find((i) => i.id === row.stockId);
            return (
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={row.stockId}
                  disabled={!isOwner}
                  onChange={(e) => updateRecipeRow(idx, 'stockId', e.target.value)}
                  className="flex-1 min-w-0 h-[38px] px-2.5 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[13px] text-[#532F0E] dark:text-[#FBF1E8] disabled:opacity-60"
                >
                  {allItems.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.name.replace('\n', ' ')} ({it.unit})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0"
                  step="any"
                  disabled={!isOwner}
                  value={row.qty}
                  onChange={(e) => updateRecipeRow(idx, 'qty', e.target.value)}
                  className="w-[74px] h-[38px] px-2 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-right text-[13px] font-bold tabular-nums text-[#532F0E] dark:text-[#FBF1E8] disabled:opacity-60"
                />
                <span className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 w-[28px]">
                  {stock?.unit || ''}
                </span>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => removeRecipeRow(idx)}
                    className="w-7 h-7 rounded-full bg-[#F5F5F5] dark:bg-[#332721] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 flex items-center justify-center cursor-pointer"
                    aria-label="Remove ingredient"
                  >
                    <Icon name="close" size={12} />
                  </button>
                )}
              </div>
            );
          })}
          {recipe.length === 0 && (
            <p className="text-[12px] text-[#532F0E]/55 dark:text-[#F2DEC9]/55">
              No ingredients linked yet.
            </p>
          )}
        </div>

        {/* Margin Guard Summary (Owner only) */}
        {isOwner && (() => {
          const mg = computeMenuMargin(
            { price: Number(price) || 0, recipe: previewRecipe },
            allItems
          );
          return (
            <div
              className={`rounded-[16px] border px-4 py-3 text-[13px] tabular-nums flex flex-wrap items-center justify-between gap-2 ${
                mg.lowMargin
                  ? 'bg-[#F96666]/10 border-[#F96666]/30 text-[#9b1c1c] dark:text-[#FF9E9E]'
                  : 'bg-[#FAF4EE] dark:bg-[#16110E] border-[#EFE6DE] dark:border-[#3A2E26] text-[#532F0E] dark:text-[#FBF1E8]'
              }`}
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                  Margin Guard · Komisi GoFood {mg.commissionPct}%
                </p>
                <p className="font-bold">HPP BOM: {formatRupiah(mg.hpp)}</p>
              </div>
              <div className="text-right">
                <p>
                  Dine-in: <b>{mg.dineInPct}%</b> ({formatRupiah(mg.dineInProfit)})
                </p>
                <p>
                  GoFood: <b>{mg.gofoodPct}%</b> ({formatRupiah(mg.gofoodProfit)})
                  {mg.lowMargin && (
                    <span className="inline-flex items-center gap-1 ml-1 font-bold">
                      <Icon name="alert" size={13} />
                      <span>Tipis</span>
                    </span>
                  )}
                </p>
              </div>
            </div>
          );
        })()}

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          {isOwner && (
            <button
              type="submit"
              className="flex-1 h-[44px] rounded-[120px] bg-[#F96666] text-white text-[15px] font-bold cursor-pointer hover:bg-[#f05252] transition-colors"
            >
              Save changes · {formatRupiah(Number(price) || 0)}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="h-[44px] px-5 rounded-[120px] bg-[#FAF4EE] dark:bg-[#332721] text-[#532F0E] dark:text-[#FBF1E8] text-[15px] cursor-pointer"
          >
            {isOwner ? 'Cancel' : 'Close'}
          </button>
          {isOwner && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(menu.id);
                onClose();
              }}
              className="h-[44px] px-4 rounded-[120px] text-[#F96666] text-[13px] font-bold cursor-pointer hover:bg-[#F96666]/10"
            >
              Delete
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function Input({ label, value, onChange, disabled, type = 'text', required = false }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
        {label}
      </span>
      <input
        type={type}
        value={value}
        disabled={disabled}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="h-[42px] px-3 rounded-[12px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[14px] text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666] disabled:opacity-60 tabular-nums"
      />
    </label>
  );
}
