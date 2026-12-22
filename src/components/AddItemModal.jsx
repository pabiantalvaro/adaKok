import React, { useState } from 'react';
import { MENU_CATEGORIES, formatRupiah } from '../data/inventory';
import { computeMenuMargin } from '../utils/poEngine';
import { Icon } from './Icon';

export default function AddItemModal({
  mode,
  onClose,
  categories,
  allItems = [],
  onAddStock,
  onAddMenu,
  onCreateCategory,
}) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'dairy');
  const [newCategoryTitle, setNewCategoryTitle] = useState('');
  const [quantity, setQuantity] = useState('4');
  const [unit, setUnit] = useState('kg');
  const [supplier, setSupplier] = useState('');
  const [unitCost, setUnitCost] = useState('25000');
  const [expiryDays, setExpiryDays] = useState('14');

  const [menuCategory, setMenuCategory] = useState(MENU_CATEGORIES[0]);
  const [price, setPrice] = useState('32000');
  const [portions, setPortions] = useState('12');
  const [buffer, setBuffer] = useState('3');
  const [imageUrl, setImageUrl] = useState('');
  const [recipe, setRecipe] = useState(() =>
    allItems[0] ? [{ stockId: allItems[0].id, qty: '0.15' }] : []
  );

  if (!mode) return null;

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
    if (!name.trim()) return;

    if (mode === 'stocks') {
      let targetCatId = categoryId;
      if (categoryId === '__new__') {
        const title = newCategoryTitle.trim() || 'Custom';
        targetCatId = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `cat-${Date.now()}`;
        onCreateCategory?.(targetCatId, title);
      }
      onAddStock(targetCatId, {
        id: `stock-${Date.now()}`,
        name: name.trim(),
        brand: brand.trim() || 'House Brand',
        quantity: Math.max(0, Number(quantity) || 0),
        unit: unit.trim() || 'pcs',
        lowThreshold: 2,
        warnThreshold: 4,
        expiryDays: Math.max(1, Number(expiryDays) || 14),
        artwork:
          targetCatId === 'matcha'
            ? 'matcha'
            : targetCatId === 'beverage-stuff'
            ? 'syrup'
            : 'eggs',
        supplier: supplier.trim() || 'Preferred Supplier',
        unitCost: Math.max(0, Number(unitCost) || 0),
        dailyUsage: 1,
        onlineBuffer: 2,
      });
    } else {
      const cleanRecipe = recipe
        .filter((r) => r.stockId && Number(r.qty) > 0)
        .map((r) => ({ stockId: r.stockId, qty: Number(r.qty) }));
      const ingNames = cleanRecipe
        .map((r) => allItems.find((i) => i.id === r.stockId)?.name.replace('\n', ' '))
        .filter(Boolean);

      onAddMenu({
        id: `menu-${Date.now()}`,
        name: name.trim(),
        category: menuCategory,
        price: Math.max(0, Number(price) || 0),
        ingredient: ingNames.length ? ingNames.join(', ') : 'House recipe',
        portions: Math.max(0, Number(portions) || 0),
        buffer: Math.max(0, Number(buffer) || 0),
        onlineQuota: Math.max(1, Number(portions) || 1),
        image: imageUrl.trim() || null,
        recipe: cleanRecipe,
      });
    }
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
        className="bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3E3129] rounded-t-[28px] sm:rounded-[28px] w-full max-w-[480px] p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl flex flex-col gap-4 max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[26px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
            {mode === 'stocks' ? 'Add Stock Item' : 'Add Menu Item'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#F5F5F5] dark:bg-[#332721] text-[#532F0E] dark:text-[#FBF1E8] flex items-center justify-center cursor-pointer"
          >
            <Icon name="close" size={14} />
          </button>
        </div>

        <Input
          label="Name"
          value={name}
          onChange={setName}
          placeholder={mode === 'stocks' ? 'e.g. Cream Cheese 1kg' : 'e.g. Hojicha Oat Latte'}
          required
        />

        {mode === 'stocks' ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
                  Category
                </span>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-[42px] px-3 rounded-[12px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[#532F0E] dark:text-[#FBF1E8] text-[14px]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                  <option value="__new__">+ Buat Kategori Baru...</option>
                </select>
              </label>
              <Input label="Brand" value={brand} onChange={setBrand} placeholder="e.g. Anchor" />
            </div>
            {categoryId === '__new__' && (
              <Input
                label="Nama Kategori Baru"
                value={newCategoryTitle}
                onChange={setNewCategoryTitle}
                placeholder="e.g. Packaging / Topping"
                required
              />
            )}
            <div className="grid grid-cols-2 gap-3">
              <Input label="Quantity" type="number" value={quantity} onChange={setQuantity} />
              <Input label="Unit" value={unit} onChange={setUnit} placeholder="kg / L / pcs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Supplier" value={supplier} onChange={setSupplier} placeholder="Supplier name" />
              <Input label="Unit Cost (Rp)" type="number" value={unitCost} onChange={setUnitCost} />
            </div>
            <Input
              label="Masa Simpan FEFO (hari)"
              type="number"
              value={expiryDays}
              onChange={setExpiryDays}
              placeholder="14"
            />
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
                  Category
                </span>
                <select
                  value={menuCategory}
                  onChange={(e) => setMenuCategory(e.target.value)}
                  className="h-[42px] px-3 rounded-[12px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[#532F0E] dark:text-[#FBF1E8] text-[14px]"
                >
                  {MENU_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <Input label="Price (Rp)" type="number" value={price} onChange={setPrice} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Initial Portions" type="number" value={portions} onChange={setPortions} />
              <Input label="Dine-in Buffer" type="number" value={buffer} onChange={setBuffer} />
            </div>

            <Input
              label="Image URL or Path"
              value={imageUrl}
              onChange={setImageUrl}
              placeholder="/menus/your-image.png or https://..."
            />

            {/* Recipe (BOM) Builder */}
            <div className="pt-2 border-t border-[#EFE6DE] dark:border-[#3A2E26] flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#532F0E]/75 dark:text-[#F9AD66]">
                  Recipe (BOM per portion)
                </span>
                <button
                  type="button"
                  onClick={addRecipeRow}
                  className="text-[12px] font-bold px-3 py-1 rounded-full bg-[#F9AD66]/25 text-[#532F0E] dark:text-[#FBF1E8] cursor-pointer hover:bg-[#F9AD66]/45"
                >
                  + Ingredient
                </button>
              </div>
              {recipe.map((row, idx) => {
                const stock = allItems.find((i) => i.id === row.stockId);
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={row.stockId}
                      onChange={(e) => updateRecipeRow(idx, 'stockId', e.target.value)}
                      className="flex-1 min-w-0 h-[38px] px-2.5 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[13px] text-[#532F0E] dark:text-[#FBF1E8]"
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
                      value={row.qty}
                      onChange={(e) => updateRecipeRow(idx, 'qty', e.target.value)}
                      className="w-[74px] h-[38px] px-2 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-right text-[13px] font-bold tabular-nums text-[#532F0E] dark:text-[#FBF1E8]"
                    />
                    <span className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 w-[28px]">
                      {stock?.unit || ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRecipeRow(idx)}
                      className="w-7 h-7 rounded-full bg-[#F5F5F5] dark:bg-[#332721] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 flex items-center justify-center cursor-pointer"
                      aria-label="Remove ingredient"
                    >
                      <Icon name="close" size={12} />
                    </button>
                  </div>
                );
              })}
              {recipe.length === 0 && (
                <p className="text-[12px] text-[#532F0E]/55 dark:text-[#F2DEC9]/55">
                  No ingredients linked yet. Click + Ingredient to build a recipe.
                </p>
              )}
            </div>

            {(() => {
              const previewRecipe = recipe
                .filter((r) => r.stockId && Number(r.qty) > 0)
                .map((r) => ({ stockId: r.stockId, qty: Number(r.qty) }));
              const mg = computeMenuMargin(
                { price: Number(price) || 0, recipe: previewRecipe },
                allItems
              );
              return (
                <div className="rounded-[14px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#EFE6DE] dark:border-[#3A2E26] px-3.5 py-2.5 text-[12px] tabular-nums flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#532F0E]/80 dark:text-[#F2DEC9]/80">
                    <b>Margin Guard:</b> HPP {formatRupiah(mg.hpp)}
                  </span>
                  <span className="font-bold text-[#532F0E] dark:text-[#FBF1E8]">
                    Dine-in {mg.dineInPct}% ·{' '}
                    <span className={`inline-flex items-center gap-1 ${mg.lowMargin ? 'text-[#F96666]' : 'text-[#1F8A5B] dark:text-emerald-400'}`}>
                      <span>GoFood {mg.gofoodPct}%</span>
                      {mg.lowMargin && <Icon name="alert" size={13} />}
                    </span>
                  </span>
                </div>
              );
            })()}
          </>
        )}

        <div className="flex gap-2.5 pt-2">
          <button
            type="submit"
            className="flex-1 h-[44px] rounded-[120px] bg-[#F96666] text-white text-[15px] font-bold cursor-pointer hover:bg-[#f05252] transition-colors"
          >
            {mode === 'stocks' ? 'Add stock' : 'Add menu'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-[44px] px-5 rounded-[120px] bg-[#FAF4EE] dark:bg-[#332721] text-[#532F0E] dark:text-[#FBF1E8] text-[15px] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type = 'text', required = false }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-bold uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
        {label}
      </span>
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-[42px] px-3 rounded-[12px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] text-[14px] text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666]"
      />
    </label>
  );
}
