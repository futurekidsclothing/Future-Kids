import React, { useState, useEffect } from 'react';
import {
  X,
  Camera,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Search,
  Share2,
  ExternalLink,
  Save,
  Globe,
  QrCode,
} from 'lucide-react';
import { Product, StoreSocialLinks, DEFAULT_SOCIAL_LINKS } from '../data/products';
import { TikTokLogo, InstagramLogo, FacebookLogo } from './SocialIcons';
import { ShareStoreQRPanel } from './ShareStoreQRModal';

interface ShopPhotoManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  photoOverrides: Record<string, string>;
  onUpdatePhoto: (productId: string, photoDataUrl: string) => void;
  onResetPhoto: (productId: string) => void;
  socialLinks?: StoreSocialLinks;
  onUpdateSocialLinks?: (newLinks: StoreSocialLinks) => void;
}

export const ShopPhotoManagerModal: React.FC<ShopPhotoManagerModalProps> = ({
  isOpen,
  onClose,
  products,
  photoOverrides,
  onUpdatePhoto,
  onResetPhoto,
  socialLinks = DEFAULT_SOCIAL_LINKS,
  onUpdateSocialLinks,
}) => {
  const [activeTab, setActiveTab] = useState<'photos' | 'social' | 'share'>('photos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'boys' | 'girls' | 'festive' | 'jewelry'>('all');
  const [uploadSuccessToast, setUploadSuccessToast] = useState<string | null>(null);

  // Social Links form state
  const [tiktokInput, setTiktokInput] = useState(socialLinks.tiktok);
  const [instagramInput, setInstagramInput] = useState(socialLinks.instagram);
  const [facebookInput, setFacebookInput] = useState(socialLinks.facebook);

  useEffect(() => {
    setTiktokInput(socialLinks.tiktok);
    setInstagramInput(socialLinks.instagram);
    setFacebookInput(socialLinks.facebook);
  }, [socialLinks]);

  if (!isOpen) return null;

  const filtered = products.filter((p) => {
    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.fabric.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const handleFileChange = (productId: string, productName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdatePhoto(productId, reader.result);
        setUploadSuccessToast(`Original physical picture saved for "${productName}" with 0% AI modification!`);
        setTimeout(() => setUploadSuccessToast(null), 4000);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveSocialLinks = (e: React.FormEvent) => {
    e.preventDefault();
    const newLinks: StoreSocialLinks = {
      tiktok: tiktokInput.trim() || DEFAULT_SOCIAL_LINKS.tiktok,
      instagram: instagramInput.trim() || DEFAULT_SOCIAL_LINKS.instagram,
      facebook: facebookInput.trim() || DEFAULT_SOCIAL_LINKS.facebook,
    };
    if (onUpdateSocialLinks) {
      onUpdateSocialLinks(newLinks);
    }
    setUploadSuccessToast('Store Social Media links updated & saved successfully!');
    setTimeout(() => setUploadSuccessToast(null), 4000);
  };

  const handleResetSocialDefaults = () => {
    setTiktokInput(DEFAULT_SOCIAL_LINKS.tiktok);
    setInstagramInput(DEFAULT_SOCIAL_LINKS.instagram);
    setFacebookInput(DEFAULT_SOCIAL_LINKS.facebook);
    if (onUpdateSocialLinks) {
      onUpdateSocialLinks(DEFAULT_SOCIAL_LINKS);
    }
    setUploadSuccessToast('Reset social links to Future Kids Jhelum defaults.');
    setTimeout(() => setUploadSuccessToast(null), 3000);
  };

  const overriddenCount = Object.keys(photoOverrides).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-[#E4E2DD]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 md:p-6 bg-[#0F4C5C] text-white flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300">
              {activeTab === 'photos' ? <Camera className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg md:text-xl font-bold font-display">
                  Future Kids Store Admin Panel
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Staff Only
                </span>
              </div>
              <p className="text-xs text-white/80 mt-1">
                Manage physical outfit photos and store social links (TikTok, Instagram, Facebook).
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="bg-[#EAE7E0] border-b border-[#E4E2DD] px-4 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('photos')}
            className={`py-3 px-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'photos'
                ? 'border-[#0F4C5C] text-[#0F4C5C] bg-white'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Physical Photos Manager ({overriddenCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('social')}
            className={`py-3 px-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'social'
                ? 'border-[#0F4C5C] text-[#0F4C5C] bg-white'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Share2 className="w-4 h-4" />
            <span>Social Links (TikTok, Instagram, Facebook)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('share')}
            className={`py-3 px-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'share'
                ? 'border-[#0F4C5C] text-[#0F4C5C] bg-white'
                : 'border-transparent text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Customer Link & QR Code</span>
          </button>
        </div>

        {/* Success Toast */}
        {uploadSuccessToast && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-5 py-2.5 text-xs text-emerald-800 flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{uploadSuccessToast}</span>
          </div>
        )}

        {/* TAB 1: Physical Photos */}
        {activeTab === 'photos' && (
          <>
            {/* Toolbar: Category tabs & Search */}
            <div className="p-4 bg-[#FAF9F6] border-b border-[#E4E2DD] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 text-xs font-medium">
                {(
                  [
                    { id: 'all', label: 'All Items' },
                    { id: 'boys', label: 'Boys' },
                    { id: 'girls', label: 'Girls' },
                    { id: 'festive', label: 'Festive' },
                    { id: 'jewelry', label: 'Jewelry' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                      selectedCategory === cat.id
                        ? 'bg-[#0F4C5C] text-white font-semibold shadow-sm'
                        : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search product name or SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs bg-white border border-[#E4E2DD] focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/20"
                />
              </div>
            </div>

            {/* Stats banner */}
            <div className="px-5 py-2 bg-amber-50/70 border-b border-amber-200/60 text-[11px] text-amber-900 flex items-center justify-between">
              <span>
                Showing <strong>{filtered.length}</strong> products · <strong>{overriddenCount}</strong> customized with direct physical store photos
              </span>
              <span className="text-zinc-500">
                Soldier Arcade, Civil Lines, Jhelum
              </span>
            </div>

            {/* Product Grid */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((product) => {
                const hasCustomPhoto = Boolean(photoOverrides[product.id]);
                const currentImg = photoOverrides[product.id] || product.image;

                return (
                  <div
                    key={product.id}
                    className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                      hasCustomPhoto
                        ? 'border-emerald-300 bg-emerald-50/30 ring-1 ring-emerald-400/40'
                        : 'border-zinc-200 bg-white hover:border-zinc-300'
                    }`}
                  >
                    <div>
                      <div className="relative aspect-square rounded-lg overflow-hidden bg-zinc-100 mb-2.5">
                        <img
                          src={currentImg}
                          alt={product.name}
                          className="w-full h-full object-contain p-2"
                        />
                        {hasCustomPhoto ? (
                          <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-semibold flex items-center gap-1 shadow-sm">
                            <CheckCircle2 className="w-3 h-3" />
                            Exact Store Photo
                          </span>
                        ) : (
                          <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-zinc-800/80 text-white text-[10px] font-medium backdrop-blur-sm">
                            Catalog Image
                          </span>
                        )}

                        {product.originalPricePkr && (
                          <span className="absolute top-2 right-2 z-10 px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold font-mono-tabular">
                            {Math.round(((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) * 100)}% OFF
                          </span>
                        )}
                      </div>

                      <h3 className="text-xs font-bold text-zinc-900 line-clamp-2 leading-tight">
                        {product.name}
                      </h3>
                      <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-1">
                        <span className="font-mono-tabular font-medium text-[#0F4C5C]">
                          Rs. {product.pricePkr.toLocaleString()}
                        </span>
                        <span className="uppercase tracking-wider text-[10px]">
                          {product.categoryLabel}
                        </span>
                      </div>
                    </div>

                    {/* Upload action buttons */}
                    <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center gap-2">
                      <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#0F4C5C] hover:bg-[#0c3e4b] text-white text-xs font-medium cursor-pointer transition-colors shadow-sm">
                        <Camera className="w-3.5 h-3.5 text-amber-300" />
                        <span>{hasCustomPhoto ? 'Replace Photo' : 'Upload Exact Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileChange(product.id, product.name, e)}
                        />
                      </label>

                      {hasCustomPhoto && (
                        <button
                          onClick={() => {
                            onResetPhoto(product.id);
                            setUploadSuccessToast(`Restored default image for "${product.name}"`);
                            setTimeout(() => setUploadSuccessToast(null), 3000);
                          }}
                          className="p-2 text-zinc-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-zinc-200 transition-colors"
                          title="Reset to default image"
                          aria-label="Reset photo"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* TAB 2: Social Media Links */}
        {activeTab === 'social' && (
          <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-6 bg-[#FAF9F6]">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-white rounded-2xl p-5 border border-[#E4E2DD] shadow-sm space-y-1">
                <div className="flex items-center gap-2 text-zinc-900 font-display font-bold text-base">
                  <Globe className="w-5 h-5 text-[#0F4C5C]" />
                  <span>Configure Official Store Social Media Links</span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  These links appear in the store header, navigation bar, WhatsApp store desk banner, and bottom footer. Customers can click them to view your official TikTok videos, Instagram photos, and Facebook page.
                </p>
              </div>

              <form onSubmit={handleSaveSocialLinks} className="bg-white rounded-2xl p-6 border border-[#E4E2DD] shadow-sm space-y-5">
                {/* TikTok */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-900 flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-black text-white flex items-center justify-center">
                        <TikTokLogo className="w-3.5 h-3.5" />
                      </div>
                      <span>TikTok URL / Handle</span>
                    </label>
                    <a
                      href={tiktokInput}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-[#0F4C5C] hover:underline flex items-center gap-1 font-medium"
                    >
                      <span>Preview Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    type="url"
                    value={tiktokInput}
                    onChange={(e) => setTiktokInput(e.target.value)}
                    placeholder="https://www.tiktok.com/@futurekidsjlm"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/30 focus:border-[#0F4C5C] font-mono-tabular"
                  />
                  <p className="text-[10px] text-zinc-400">
                    Example: https://www.tiktok.com/@futurekidsjlm
                  </p>
                </div>

                {/* Instagram */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-900 flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center">
                        <InstagramLogo className="w-3.5 h-3.5" />
                      </div>
                      <span>Instagram URL / Handle</span>
                    </label>
                    <a
                      href={instagramInput}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-[#0F4C5C] hover:underline flex items-center gap-1 font-medium"
                    >
                      <span>Preview Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    type="url"
                    value={instagramInput}
                    onChange={(e) => setInstagramInput(e.target.value)}
                    placeholder="https://www.instagram.com/futurebrandpakistan"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/30 focus:border-[#0F4C5C] font-mono-tabular"
                  />
                  <p className="text-[10px] text-zinc-400">
                    Example: https://www.instagram.com/futurebrandpakistan
                  </p>
                </div>

                {/* Facebook */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-900 flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-[#1877F2] text-white flex items-center justify-center">
                        <FacebookLogo className="w-3.5 h-3.5" />
                      </div>
                      <span>Facebook Page URL</span>
                    </label>
                    <a
                      href={facebookInput}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-[#0F4C5C] hover:underline flex items-center gap-1 font-medium"
                    >
                      <span>Preview Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    type="url"
                    value={facebookInput}
                    onChange={(e) => setFacebookInput(e.target.value)}
                    placeholder="https://www.facebook.com/futurebrandpakistan"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/30 focus:border-[#0F4C5C] font-mono-tabular"
                  />
                  <p className="text-[10px] text-zinc-400">
                    Example: https://www.facebook.com/futurebrandpakistan
                  </p>
                </div>

                {/* Form buttons */}
                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleResetSocialDefaults}
                    className="px-3 py-2 text-xs text-zinc-500 hover:text-zinc-800 transition-colors"
                  >
                    Restore Defaults
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#0F4C5C] hover:bg-[#0c3e4b] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Social Links</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: Customer Share Link & QR Code */}
        {activeTab === 'share' && (
          <div className="flex-1 overflow-y-auto p-5 md:p-8 bg-[#FAF9F6]">
            <ShareStoreQRPanel />
          </div>
        )}

        {/* Footer */}
        <div className="p-4 bg-[#FAF9F6] border-t border-[#E4E2DD] flex items-center justify-between text-xs text-zinc-600">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              {activeTab === 'photos'
                ? 'Direct Photo Engine active: Photos are stored directly with zero AI filtering.'
                : activeTab === 'social'
                  ? 'Social Links Engine: Links update live across customer app and footer.'
                  : 'Customer App Share & QR Code: Ready to share on WhatsApp or print for counter.'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-zinc-900 text-white font-medium hover:bg-black transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
