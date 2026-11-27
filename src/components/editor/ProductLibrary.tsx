import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ChevronDown, Plus, Star, Tag } from 'lucide-react';
import { PRODUCTS, CATEGORIES } from '../../data/products';
import { useEditorStore } from '../../store/editorStore';
import { useToastStore } from '../../store/toastStore';
import { useAppStore } from '../../store/appStore';
import type { Product } from '../../types';

export function ProductLibrary() {
  const { t, language } = useAppStore();
  const { addObject } = useEditorStore();
  const { addToast } = useToastStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [showFilters, setShowFilters] = useState(false);
  const [maxPrice, setMaxPrice] = useState(10000);

  const filtered = useMemo(() => {
    let list = PRODUCTS;
    if (activeCategory !== 'all') list = list.filter(p => p.category === activeCategory);
    if (search) list = list.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
    );
    if (maxPrice < 10000) list = list.filter(p => p.price <= maxPrice);
    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [activeCategory, search, sortBy, maxPrice]);

  const handleAddToRoom = (product: Product, e?: React.MouseEvent) => {
    e?.stopPropagation();
    addObject({
      productId: product.id,
      sku: product.sku,
      x: 100 + Math.random() * 200,
      y: 100 + Math.random() * 100,
      width: Math.min(product.width, 220),
      height: Math.min(product.height, 180),
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      zIndex: Date.now(),
      variantId: product.variants[0]?.id,
      image: product.image,
      productName: product.name,
      price: product.price,
      locked: false,
      visible: true,
    });
    addToast(t('notifications.productAdded'), 'success');
  };

  const handleDragStart = (e: React.DragEvent, product: Product) => {
    e.dataTransfer.setData('productId', product.id);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-100">
        <h2 className="font-bold text-gray-900 text-sm mb-3">{t('editor.products')}</h2>
        {/* Search */}
        <div className="relative mb-2">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('editor.search')}
            className="w-full ps-9 pe-4 py-2.5 text-sm bg-gray-100 rounded-xl border-2 border-transparent focus:border-amber-400 focus:bg-white outline-none transition-all"
          />
        </div>
        {/* Sort & Filter row */}
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="flex-1 text-xs bg-gray-100 rounded-lg px-2 py-2 outline-none border border-transparent focus:border-amber-400 cursor-pointer"
          >
            <option value="default">{t('editor.defaultSort')}</option>
            <option value="price-asc">{t('editor.priceLowHigh')}</option>
            <option value="price-desc">{t('editor.priceHighLow')}</option>
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${showFilters ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}
          >
            <Filter className="w-3.5 h-3.5" />
            {t('editor.filter')}
          </button>
        </div>
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-2 p-3 bg-gray-50 rounded-xl">
                <label className="text-xs font-semibold text-gray-600">{t('editor.maxPrice')}: SAR {maxPrice.toLocaleString()}</label>
                <input
                  type="range" min="100" max="10000" step="100"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full mt-1 accent-amber-400"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Category scroll */}
      <div className="flex gap-1.5 overflow-x-auto px-4 py-3 border-b border-gray-100 flex-shrink-0">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeCategory === cat.id
                ? 'text-gray-900 shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            style={activeCategory === cat.id ? { background: '#FFB531' } : {}}
          >
            <span>{cat.icon}</span>
            <span>{language === 'ar' ? cat.nameAr : cat.name}</span>
          </button>
        ))}
      </div>

      {/* Product count */}
      <div className="px-4 py-2 flex items-center justify-between flex-shrink-0">
        <span className="text-xs text-gray-400 font-medium">{filtered.length} {t('editor.productsCount')}</span>
      </div>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToRoom={handleAddToRoom}
              onDragStart={handleDragStart}
              language={language}
              t={t}
            />
          ))}
          {filtered.length === 0 && (
            <div className="col-span-2 py-12 text-center text-gray-400">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium">No products found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ProductCardProps {
  product: Product;
  onAddToRoom: (product: Product, e?: React.MouseEvent) => void;
  onDragStart: (e: React.DragEvent, product: Product) => void;
  language: string;
  t: (key: string) => string;
}

function ProductCard({ product, onAddToRoom, onDragStart, language, t }: ProductCardProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -2 }}
      draggable
      onDragStart={(e) => onDragStart(e as any, product)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing group"
    >
      {/* Image */}
      <div className="relative h-28 overflow-hidden bg-gradient-to-b from-gray-50 to-gray-100/70 flex items-center justify-center p-2">
        <img
          src={product.thumbnail}
          alt={product.name}
          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-sm"
          draggable={false}
        />
        {/* Badge */}
        {product.badge && (
          <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md text-xs font-bold"
            style={product.badge === 'Premium' ? { background: '#EC6B1F', color: 'white' } :
                   product.badge === 'New' ? { background: '#10B981', color: 'white' } :
                   { background: '#FFB531', color: '#1a1a1a' }}>
            {product.badge}
          </span>
        )}
        {/* Quick add overlay */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/20 flex items-center justify-center"
            >
              <motion.button
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                onClick={(e) => onAddToRoom(product, e)}
                className="w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-amber-50 transition-colors"
              >
                <Plus className="w-5 h-5 text-amber-600" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Info */}
      <div className="p-2.5">
        <p className="text-xs text-gray-400 font-medium mb-0.5">{product.sku}</p>
        <p className="text-xs font-semibold text-gray-800 leading-tight mb-1.5 line-clamp-2">
          {language === 'ar' ? product.nameAr : product.name}
        </p>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="text-xs text-gray-500 font-medium">{product.rating}</span>
          </div>
        )}

        {/* Color dots */}
        {product.variants.some(v => v.color) && (
          <div className="flex gap-1 mb-2">
            {product.variants.slice(0, 4).map((v) => v.color && (
              <div
                key={v.id}
                className="w-3 h-3 rounded-full border border-gray-200 flex-shrink-0"
                style={{ background: v.color }}
                title={v.name}
              />
            ))}
          </div>
        )}

        {/* Price & Add button */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-black text-gray-900">
            SAR {product.price.toLocaleString()}
          </span>
          <button
            onClick={(e) => onAddToRoom(product, e)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
            style={{ background: '#FFB531' }}
          >
            <Plus className="w-4 h-4 text-gray-900" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
