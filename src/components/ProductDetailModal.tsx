import React, { useState } from 'react';
import { X, ShoppingBag, ShieldCheck, Truck, Ruler, Check, Camera, RotateCcw } from 'lucide-react';
import { Product, PAKISTAN_KIDS_SIZE_CHART, STORE_INFO } from '../data/products';
import { WhatsAppLogo } from './WhatsAppLogo';
import { TikTokLogo, InstagramLogo, FacebookLogo } from './SocialIcons';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  onUpdatePhoto?: (productId: string, photoDataUrl: string) => void;
  onResetPhoto?: (productId: string) => void;
  isCustomPhoto?: boolean;
  isAdmin?: boolean;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onUpdatePhoto,
  onResetPhoto,
  isCustomPhoto,
  isAdmin = false,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>(product?.ageSizes[1] || product?.ageSizes[0] || '4-5Y');
  const [selectedColor, setSelectedColor] = useState<string>(product?.colors[0]?.name || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [showSizeChart, setShowSizeChart] = useState<boolean>(false);
  const [heightInputCm, setHeightInputCm] = useState<string>('108');
  const [imgError, setImgError] = useState<boolean>(false);

  React.useEffect(() => {
    if (product) {
      setSelectedSize(product.ageSizes[1] || product.ageSizes[0] || '4-5Y');
      setSelectedColor(product.colors[0]?.name || '');
      setQuantity(1);
      setImgError(false);
    }
  }, [product]);

  if (!product) return null;

  const getRecommendedSize = (cmStr: string) => {
    const cm = parseInt(cmStr, 10);
    if (isNaN(cm)) return 'Enter child height (75–165 cm)';
    if (cm <= 92) return '1-2Y (Toddler XS)';
    if (cm <= 106) return '3-4Y (Kids Small)';
    if (cm <= 118) return '5-6Y (Kids Medium)';
    if (cm <= 130) return '7-8Y (Kids Large)';
    if (cm <= 142) return '9-10Y (Junior)';
    if (cm <= 154) return '11-12Y (Teen Small)';
    return '13-14Y (Teen Medium)';
  };

  const handleWhatsAppInquiry = (waNumber: string = STORE_INFO.whatsappNumber) => {
    const message = encodeURIComponent(
      `Assalam-o-Alaikum Future Kids Jhelum! I want to inquire about:\n• Item: ${product.name} (${product.sku})\n• Size: ${selectedSize}\n• Color: ${selectedColor}\n• Price: Rs. ${product.pricePkr.toLocaleString()}`
    );
    window.location.href = `https://wa.me/${waNumber}?text=${message}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-sm p-0 md:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-t-3xl md:rounded-2xl bg-[#FAF9F6] border border-[#E4E2DD] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Image Gallery */}
        <div className="relative md:w-1/2 bg-[#F4F2ED] flex items-center justify-center min-h-[250px] md:min-h-[500px] p-4">
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              onError={() => setImgError(true)}
              className="w-full h-full object-contain max-h-[320px] md:max-h-[520px] rounded-xl"
            />
          ) : (
            <div className="p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#0F4C5C]/10 text-[#0F4C5C] flex items-center justify-center mx-auto mb-3 font-display font-bold text-xl">
                FK
              </div>
              <p className="text-sm font-medium text-zinc-700">{product.name}</p>
            </div>
          )}
          {/* Physical Photo Upload Overlay — Visible in Admin Panel Only */}
          {isAdmin && onUpdatePhoto && (
            <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/80 hover:bg-black text-white text-[11px] font-medium cursor-pointer shadow-lg backdrop-blur-md transition-all border border-white/20">
                <Camera className="w-3.5 h-3.5 text-amber-300" />
                <span>{isCustomPhoto ? 'Replace with Real Photo' : 'Upload Real Shop Photo (Admin)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        onUpdatePhoto(product.id, reader.result);
                      }
                    };
                    reader.readAsDataURL(file);
                    e.target.value = '';
                  }}
                />
              </label>

              {isCustomPhoto && onResetPhoto && (
                <button
                  onClick={() => onResetPhoto(product.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/90 hover:bg-white text-zinc-700 hover:text-rose-600 text-[11px] font-medium shadow-md transition-colors flex items-center gap-1 border border-zinc-200"
                  title="Reset to default image"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          )}

          {isCustomPhoto && (
            <span className="absolute top-4 left-4 z-20 px-2.5 py-1 rounded-md bg-emerald-600/90 text-white text-[11px] font-semibold backdrop-blur-md shadow-md flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              100% Real Physical Photo
            </span>
          )}

          <button
            onClick={onClose}
            className="md:hidden absolute top-4 right-4 min-h-[44px] min-w-[44px] rounded-full bg-white/90 backdrop-blur-md text-zinc-900 flex items-center justify-center shadow-md z-20"
            aria-label="Close product view"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="md:w-1/2 p-6 md:p-8 overflow-y-auto flex flex-col justify-between bg-[#FAF9F6]">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-2">
              <div className="flex items-center gap-1.5">
                <span className="uppercase tracking-wider font-medium text-[#0F4C5C]">
                  {product.categoryLabel}
                </span>
                <span>·</span>
                <span className="font-mono-tabular">{product.sku}</span>
                <span>·</span>
                <span>{product.stockStatus}</span>
              </div>
              <button
                onClick={onClose}
                className="hidden md:flex min-h-[40px] min-w-[40px] -mr-2 items-center justify-center text-zinc-400 hover:text-zinc-800 rounded-lg transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="text-xl md:text-2xl font-display font-semibold text-zinc-900 leading-snug">
              {product.name}
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">{product.urduSubtitle}</p>

            {/* Price & Rating */}
            <div className="mt-4 pb-4 border-b border-[#E4E2DD] flex items-baseline justify-between">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-zinc-900 font-mono-tabular">
                  Rs. {product.pricePkr.toLocaleString()}
                </span>
                {product.originalPricePkr && (
                  <>
                    <span className="text-sm text-zinc-400 line-through font-mono-tabular">
                      Rs. {product.originalPricePkr.toLocaleString()}
                    </span>
                    <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 font-mono-tabular">
                      {Math.round(((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) * 100)}% OFF
                    </span>
                  </>
                )}
              </div>
              <div className="text-xs text-zinc-600 font-mono-tabular">
                ★ {product.rating.toFixed(1)} · {product.reviewCount} Jhelum Reviews
              </div>
            </div>

            <p className="mt-4 text-sm text-zinc-600 leading-relaxed">
              {product.description}
            </p>

            {/* Color Selection */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-zinc-800">
                  Color: <span className="font-normal text-zinc-600">{selectedColor}</span>
                </span>
                <span className="text-zinc-500">{product.fabric}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                        active
                          ? 'border-[#0F4C5C] bg-[#0F4C5C]/5 text-zinc-900 shadow-xs'
                          : 'border-[#E4E2DD] bg-white text-zinc-600 hover:border-zinc-400'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="whitespace-nowrap">{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Age / Size Selection + Interactive Size Finder */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-zinc-800">
                  Select Child Age Size: <span className="text-[#0F4C5C]">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeChart(!showSizeChart)}
                  className="text-[#0F4C5C] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>{showSizeChart ? 'Hide Size Guide' : 'Pakistan Size Calculator'}</span>
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {product.ageSizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-h-[44px] rounded-xl border text-xs font-semibold font-mono-tabular transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0F4C5C] text-white border-[#0F4C5C]'
                          : 'bg-white text-zinc-700 border-[#E4E2DD] hover:border-zinc-400'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {showSizeChart && (
                <div className="mt-3 p-4 rounded-xl bg-white border border-[#E4E2DD] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E4E2DD]">
                    <label className="text-xs font-medium text-zinc-700">
                      Child Height (cm):
                      <input
                        type="number"
                        min={55}
                        max={160}
                        value={heightInputCm}
                        onChange={(e) => setHeightInputCm(e.target.value)}
                        className="ml-2 w-20 px-2.5 py-1 rounded-lg border border-zinc-300 text-xs font-mono-tabular"
                      />
                    </label>
                    <span className="text-xs font-semibold text-[#0F4C5C]">
                      Recommended: {getRecommendedSize(heightInputCm)}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px] font-mono-tabular">
                      <thead>
                        <tr className="border-b border-[#E4E2DD] text-zinc-500">
                          <th className="py-1.5 pr-2">Age</th>
                          <th className="py-1.5 px-2">Height</th>
                          <th className="py-1.5 px-2">Chest</th>
                          <th className="py-1.5 pl-2">Length</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 text-zinc-700">
                        {PAKISTAN_KIDS_SIZE_CHART.map((row) => (
                          <tr key={row.ageGroup}>
                            <td className="py-1.5 pr-2 font-sans font-medium">{row.ageGroup}</td>
                            <td className="py-1.5 px-2">{row.heightCm}</td>
                            <td className="py-1.5 px-2">{row.chestInches}</td>
                            <td className="py-1.5 pl-2">{row.kurtaLengthInches}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Jhelum Delivery Guarantee */}
            <div className="mt-5 p-3.5 rounded-xl bg-[#F3F1EC] border border-[#E4E2DD] space-y-1.5 text-xs text-zinc-700">
              <div className="flex items-center gap-2 font-medium text-zinc-900">
                <Truck className="w-4 h-4 text-[#0F4C5C] shrink-0" />
                <span>Same-Day Jhelum Rider Delivery (Civil Lines, Cantt, Citi Housing)</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-600">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>7-Day Easy Size Exchange at Future Kids Soldier Arcade Civil Line Opposite Church Jhelum</span>
              </div>
            </div>

            {/* Social Media Links for Product Styling */}
            <div className="mt-3 p-3 rounded-xl bg-white border border-[#E4E2DD] flex items-center justify-between gap-2 text-xs">
              <span className="text-zinc-600 font-medium">Follow Outfit Looks:</span>
              <div className="flex items-center gap-2">
                <a
                  href={STORE_INFO.socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded-md bg-black text-white text-[11px] font-medium flex items-center gap-1 hover:opacity-85"
                  title="TikTok Reels"
                >
                  <TikTokLogo className="w-3 h-3" />
                  <span>TikTok</span>
                </a>
                <a
                  href={STORE_INFO.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded-md bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white text-[11px] font-medium flex items-center gap-1 hover:opacity-85"
                  title="Instagram Photos"
                >
                  <InstagramLogo className="w-3 h-3" />
                  <span>Instagram</span>
                </a>
                <a
                  href={STORE_INFO.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded-md bg-[#1877F2] text-white text-[11px] font-medium flex items-center gap-1 hover:opacity-85"
                  title="Facebook Page"
                >
                  <FacebookLogo className="w-3 h-3" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>
          </div>

          {/* Sticky Bottom Purchase Actions */}
          <div className="mt-6 pt-4 border-t border-[#E4E2DD] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex items-center border border-[#E4E2DD] rounded-xl bg-white px-2 h-12 shrink-0 justify-between sm:justify-start">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 flex items-center justify-center text-zinc-700 font-bold hover:bg-zinc-100 rounded-lg cursor-pointer"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-8 text-center text-sm font-semibold font-mono-tabular">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 flex items-center justify-center text-zinc-700 font-bold hover:bg-zinc-100 rounded-lg cursor-pointer"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, selectedSize, selectedColor, quantity);
                onClose();
              }}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-black hover:bg-zinc-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 text-white" />
              <span>
                Add to Bag · Rs. {(product.pricePkr * quantity).toLocaleString()}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleWhatsAppInquiry(STORE_INFO.whatsappNumber)}
                className="flex-1 sm:flex-none min-h-[48px] px-3.5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                title={`Ask on WhatsApp ${STORE_INFO.phoneDisplay}`}
              >
                <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                <span>{STORE_INFO.phoneDisplay}</span>
              </button>
              <button
                type="button"
                onClick={() => handleWhatsAppInquiry(STORE_INFO.secondaryWhatsappNumber)}
                className="flex-1 sm:flex-none min-h-[48px] px-3.5 py-3 rounded-xl bg-[#128C7E] hover:bg-[#0f766a] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                title={`Ask on WhatsApp ${STORE_INFO.secondaryPhoneDisplay}`}
              >
                <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                <span>{STORE_INFO.secondaryPhoneDisplay}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
