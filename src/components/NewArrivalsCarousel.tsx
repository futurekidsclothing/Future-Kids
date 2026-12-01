import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Product, CategoryId } from '../data/products';

interface NewArrivalsCarouselProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string, color: string, qty: number) => void;
  onSelectCategory?: (category: CategoryId) => void;
}

export const NewArrivalsCarousel: React.FC<NewArrivalsCarouselProps> = ({
  products,
  onSelectProduct,
  onQuickAdd,
}) => {
  // Filter to clothing outfits for the New Arrivals picture slide (excluding small jewelry items so the slide showcases the Future Poppins outfits)
  const slideProducts = products.filter((p) => p.category !== 'jewelry');

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    if (isPaused || slideProducts.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slideProducts.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, slideProducts.length]);

  const activeProduct = slideProducts[currentIndex] || slideProducts[0];
  if (!activeProduct) return null;

  const defaultSize = activeProduct.ageSizes[1] || activeProduct.ageSizes[0];
  const defaultColor = activeProduct.colors[0]?.name || 'Standard';

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slideProducts.length) % slideProducts.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slideProducts.length);
  };

  return (
    <div
      className="mb-10 rounded-3xl overflow-hidden border border-[#E4E2DD] bg-white shadow-sm"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-8 py-3 sm:py-4 bg-zinc-950 text-white flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#E09F3E] shrink-0" />
          <h3 className="text-sm sm:text-lg font-display font-bold tracking-tight text-white">
            New Arrivals
          </h3>
          <span className="text-xs font-mono-tabular text-zinc-400">
            ({currentIndex + 1} / {slideProducts.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous New Arrival Picture"
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white border border-white/15 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-white" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next New Arrival Picture"
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white border border-white/15 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>

      {/* Main Picture Slide Stage */}
      <div className="p-4 sm:p-6 bg-[#F3F1EC]">
        <div className="relative rounded-2xl overflow-hidden bg-white border border-[#E4E2DD] flex flex-col items-center justify-center">
          {/* Previous Arrow Overlay on Picture */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous picture"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Full Uncropped Outfit Picture */}
          <div
            onClick={() => onSelectProduct(activeProduct)}
            className="w-full h-[270px] sm:h-[420px] lg:h-[500px] flex items-center justify-center bg-white p-2 sm:p-4 cursor-pointer"
          >
            <img
              src={activeProduct.image}
              alt={activeProduct.name}
              className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-[1.02]"
            />
          </div>

          {/* Next Arrow Overlay on Picture */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next picture"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Thumbnail Strip of All New Arrivals Pictures */}
        <div className="mt-4 flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto py-1">
          {slideProducts.map((item, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden bg-white border-2 shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-black ring-2 ring-[#E09F3E] scale-105'
                    : 'border-[#E4E2DD] opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-contain p-1"
                />
              </button>
            );
          })}
        </div>

        {/* Bottom Caption & Quick Action Bar */}
        <div className="mt-4 pt-4 border-t border-[#E4E2DD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-black text-[#E09F3E] text-[11px] font-bold uppercase tracking-wider">
                New Arrival
              </span>
              <h4
                onClick={() => onSelectProduct(activeProduct)}
                className="text-sm sm:text-base font-display font-bold text-zinc-900 hover:underline cursor-pointer"
              >
                {activeProduct.name}
              </h4>
            </div>
            <p className="text-xs text-zinc-600 mt-1">
              Sizes Available: 1 to 14 Years · {activeProduct.fabric}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <span className="text-base sm:text-lg font-bold font-mono-tabular text-zinc-900">
                Rs. {activeProduct.pricePkr.toLocaleString()}
              </span>
              {activeProduct.originalPricePkr && (
                <div className="flex items-center justify-end gap-1.5">
                  <span className="text-[11px] text-zinc-400 line-through font-mono-tabular">
                    Rs. {activeProduct.originalPricePkr.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-bold text-rose-600 font-mono-tabular">
                    ({Math.round(((activeProduct.originalPricePkr - activeProduct.pricePkr) / activeProduct.originalPricePkr) * 100)}% OFF)
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onQuickAdd(activeProduct, defaultSize, defaultColor, 1)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Add to Bag ({defaultSize})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
