import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Clock } from 'lucide-react';
import {
  BLESSED_FRIDAY_POSTER_BACKDROP,
  HERO_STOREFRONT_IMAGE,
  STORE_INFO,
} from '../data/products';
import { butterflyBraceletsImg } from '../data/embeddedImages';

interface BlessedFridayPosterProps {
  onShopAll: () => void;
  onShopBoys: () => void;
  onShopGirls: () => void;
  onShopJackets: () => void;
  onShopJewelry: () => void;
  onVisitStore?: () => void;
}

interface PosterSlide {
  id: string;
  variant: 'shopfront' | 'backdrop' | 'showcase';
  eyebrow: string;
  headline: string;
  discount: string;
  subline: string;
  address?: string;
  hours?: string;
  image: string;
  bgClass: string;
  onClick: () => void;
}

export const BlessedFridayPoster: React.FC<BlessedFridayPosterProps> = ({
  onShopAll,
  onShopBoys,
  onShopGirls,
  onShopJackets,
  onShopJewelry,
  onVisitStore,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});

  const slides: PosterSlide[] = [
    {
      id: 'shopfront-first',
      variant: 'shopfront',
      eyebrow: 'Future Kids · Jhelum Flagship Store',
      headline: 'Future Kids',
      discount: 'FLAT 30% OFF',
      subline: 'Blessed Friday Storewide Sale',
      address: 'Soldier Arcade Civil Lines Opposite Church Jhelum',
      hours: STORE_INFO.hours,
      image: HERO_STOREFRONT_IMAGE,
      bgClass: 'from-[#09090B] via-[#13151A] to-[#0F4C5C]',
      onClick: onShopAll,
    },
    {
      id: 'storewide',
      variant: 'backdrop',
      eyebrow: 'Future Kids Jhelum',
      headline: 'Blessed Friday',
      discount: 'FLAT 30% OFF',
      subline: 'On All Items',
      image: BLESSED_FRIDAY_POSTER_BACKDROP,
      bgClass: 'from-[#09090B] via-[#121216] to-[#0F4C5C]',
      onClick: onShopAll,
    },
    {
      id: 'jackets',
      variant: 'showcase',
      eyebrow: 'Winter Jackets · Boys & Girls',
      headline: 'Blessed Friday',
      discount: 'FLAT 30% OFF',
      subline: 'Puffer & Fleece Hooded Jackets',
      image: '/assets/aistudio/maroon4890_ea670836.webp',
      bgClass: 'from-[#18181B] via-[#271015] to-[#09090B]',
      onClick: onShopJackets,
    },
    {
      id: 'boys',
      variant: 'showcase',
      eyebrow: 'Boys · Ages 1–14Y',
      headline: 'Blessed Friday',
      discount: 'FLAT 30% OFF',
      subline: 'Boys Shirts & Sweatshirts',
      image: '/assets/aistudio/minecraft2690_9e9b9d99.webp',
      bgClass: 'from-[#09090B] via-[#0F4C5C]/80 to-[#18181B]',
      onClick: onShopBoys,
    },
    {
      id: 'girls',
      variant: 'showcase',
      eyebrow: 'Girls · Ages 1–14Y',
      headline: 'Blessed Friday',
      discount: 'FLAT 30% OFF',
      subline: 'Girls Frocks & Sweatshirts',
      image: '/assets/aistudio/barbie3490_32ef2764.webp',
      bgClass: 'from-[#1B0D18] via-[#281222] to-[#09090B]',
      onClick: onShopGirls,
    },
    {
      id: 'jewelry',
      variant: 'showcase',
      eyebrow: 'Hand Made Jewelry',
      headline: 'Blessed Friday',
      discount: 'FLAT 30% OFF',
      subline: 'Bracelets & Accessories',
      image: butterflyBraceletsImg,
      bgClass: 'from-[#14110B] via-[#09090B] to-[#2B200B]',
      onClick: onShopJewelry,
    },
    {
      id: 'shopfront-last',
      variant: 'shopfront',
      eyebrow: 'Visit Us In-Store · Jhelum',
      headline: 'Future Kids',
      discount: 'FLAT 30% OFF',
      subline: 'Blessed Friday Storewide Sale',
      address: 'Soldier Arcade Civil Lines Opposite Church Jhelum',
      hours: STORE_INFO.hours,
      image: HERO_STOREFRONT_IMAGE,
      bgClass: 'from-[#0F4C5C] via-[#13151A] to-[#09090B]',
      onClick: onVisitStore || onShopAll,
    },
  ];

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <section aria-label="Future Kids Shop Front & Blessed Friday Flat 30% Off Slider" className="pt-4 md:pt-5">
      <div
        className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#09090B] text-white border border-zinc-800 shadow-xl select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Sliding Track */}
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide) => (
            <div
              key={slide.id}
              onClick={slide.onClick}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  slide.onClick();
                }
              }}
              className={`relative w-full shrink-0 h-[360px] sm:h-[400px] lg:h-[440px] flex items-center justify-center bg-gradient-to-br ${slide.bgClass} cursor-pointer overflow-hidden`}
            >
              {/* Subtle golden poster border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 sm:inset-3.5 rounded-xl sm:rounded-2xl border border-[#E09F3E]/35 z-10"
              />

              {slide.variant === 'shopfront' ? (
                <div className="relative z-10 w-full h-full px-10 sm:px-14 pt-3.5 pb-9 sm:py-6 sm:pb-10 flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-6 items-center">
                  {/* Properly Fitted Full Shop Front Photo (Uncropped object-contain) */}
                  <div className="w-full flex-1 min-h-0 md:h-full md:col-span-7 flex items-center justify-center rounded-xl sm:rounded-2xl bg-black/50 border border-[#E09F3E]/35 p-1.5 sm:p-2 overflow-hidden">
                    {!failedSlides[slide.id] ? (
                      <img
                        src={slide.image}
                        alt="Future Kids storefront at Soldier Arcade Civil Lines Opposite Church Jhelum"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))}
                        className="w-full h-full object-contain rounded-lg sm:rounded-xl"
                      />
                    ) : (
                      <span className="font-display text-lg font-bold text-[#E09F3E]">
                        Future Kids — Jhelum Store
                      </span>
                    )}
                  </div>

                  {/* Store Address & Blessed Friday Info */}
                  <div className="w-full md:col-span-5 flex flex-col items-center md:items-start text-center md:text-left justify-center shrink-0 space-y-1.5 sm:space-y-2.5">
                    <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#E09F3E]">
                      {slide.eyebrow}
                    </p>
                    <h2 className="font-display font-bold tracking-tight text-white text-xl sm:text-3xl lg:text-4xl leading-tight">
                      {slide.headline}{' '}
                      <span className="text-[#E09F3E] font-black">{slide.discount}</span>
                    </h2>
                    <div className="w-full rounded-xl bg-white/10 border border-white/15 px-3 py-2 sm:px-4 sm:py-3 flex items-start gap-2 text-left">
                      <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#E09F3E] shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm lg:text-base font-semibold text-white leading-snug">
                        {slide.address}
                      </p>
                    </div>
                    {slide.hours && (
                      <div className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-300">
                        <Clock className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
                        <span>{slide.hours}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : slide.variant === 'backdrop' ? (
                <>
                  {!failedSlides[slide.id] && (
                    <img
                      src={slide.image}
                      alt={`${slide.headline} ${slide.discount}`}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))}
                      className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/75"
                  />
                  <div className="relative z-10 px-10 sm:px-16 pb-8 pt-4 text-center flex flex-col items-center justify-center">
                    <p className="text-[11px] sm:text-sm font-semibold uppercase tracking-[0.22em] text-zinc-200 mb-2 sm:mb-3">
                      {slide.eyebrow}
                    </p>
                    <h1 className="font-display font-bold tracking-tight text-white leading-[0.95] text-4xl sm:text-6xl lg:text-8xl drop-shadow-md">
                      {slide.headline}
                    </h1>
                    <p className="mt-2 sm:mt-4 font-display font-black tracking-tight text-[#E09F3E] leading-[0.95] text-4xl sm:text-7xl lg:text-[5.5rem] drop-shadow-lg font-mono-tabular">
                      {slide.discount}
                    </p>
                    <p className="mt-3 sm:mt-4 text-xs sm:text-base font-medium tracking-wider uppercase text-zinc-200">
                      {slide.subline}
                    </p>
                  </div>
                </>
              ) : (
                <div className="relative z-10 w-full h-full px-10 sm:px-16 pt-4 pb-9 sm:py-6 sm:pb-10 grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-6 items-center">
                  {/* Oversized Blessed Friday Typography */}
                  <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left justify-center">
                    <p className="text-[10px] sm:text-sm font-semibold uppercase tracking-[0.2em] text-zinc-200 mb-1 sm:mb-2">
                      {slide.eyebrow}
                    </p>
                    <h2 className="font-display font-bold tracking-tight text-white leading-[0.95] text-3xl sm:text-5xl lg:text-6xl drop-shadow-md">
                      {slide.headline}
                    </h2>
                    <p className="mt-1.5 sm:mt-3 font-display font-black tracking-tight text-[#E09F3E] leading-[0.95] text-3xl sm:text-5xl lg:text-6xl drop-shadow-lg font-mono-tabular">
                      {slide.discount}
                    </p>
                    <p className="mt-1.5 sm:mt-3 text-[11px] sm:text-sm font-medium tracking-wider uppercase text-zinc-200">
                      {slide.subline}
                    </p>
                  </div>

                  {/* Properly Fitted Product Image (object-contain inside framed studio box) */}
                  <div className="md:col-span-5 flex items-center justify-center min-h-0 h-full">
                    <div className="h-[145px] sm:h-[260px] lg:h-[320px] aspect-square rounded-xl sm:rounded-2xl bg-white/95 border border-[#E09F3E]/50 p-2 sm:p-3 shadow-2xl flex items-center justify-center overflow-hidden">
                      {!failedSlides[slide.id] ? (
                        <img
                          src={slide.image}
                          alt={slide.subline}
                          referrerPolicy="no-referrer"
                          onError={() => setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      ) : (
                        <span className="text-xs font-semibold text-zinc-700 text-center">
                          {slide.subline}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Prev / Next Slide Buttons */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute left-2 sm:left-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-black/85 border border-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="absolute right-2 sm:right-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-black/85 border border-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Slide Indicator Dots */}
        <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2">
          {slides.map((slide, index) => {
            const active = index === currentSlide;
            return (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to slide ${index + 1}: ${slide.eyebrow}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentSlide(index);
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  active ? 'w-7 bg-[#E09F3E]' : 'w-2 bg-white/45 hover:bg-white/80'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
