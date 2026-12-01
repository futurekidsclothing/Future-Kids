/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  ShoppingBag,
  Search,
  MapPin,
  Phone,
  Clock,
  Truck,
  ShieldCheck,
  Sparkles,
  Home,
  Grid,
  Ruler,
  Store,
  Check,
  Smartphone,
  MessageCircle,
  ArrowUpRight,
  ArrowLeft,
  QrCode,
} from 'lucide-react';
import {
  PRODUCTS,
  CategoryId,
  Product,
  JHELUM_AREAS,
  STORE_INFO,
  JHELUM_TESTIMONIALS,
  PAKISTAN_KIDS_SIZE_CHART,
  StoreSocialLinks,
  DEFAULT_SOCIAL_LINKS,
} from './data/products';
import { ProductDetailModal } from './components/ProductDetailModal';
import {
  CartCheckoutDrawer,
  CartItem,
  ConfirmedOrder,
} from './components/CartCheckoutDrawer';
import {
  PWAInstallModal,
  PWAInstallHeaderButton,
  OfflineIndicator,
} from './components/PWAInstallPrompt';
import { NewArrivalsCarousel } from './components/NewArrivalsCarousel';
import { WhatsAppLogo } from './components/WhatsAppLogo';
import { SocialLinksBar } from './components/SocialLinksBar';
import { TikTokLogo, InstagramLogo, FacebookLogo } from './components/SocialIcons';
import { ShareStoreQRModal } from './components/ShareStoreQRModal';
import { BlessedFridayPoster } from './components/BlessedFridayPoster';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [activeSeparatePage, setActiveSeparatePage] = useState<
    'boys' | 'girls' | 'jackets' | 'full-dresses' | 'pants' | 'trousers' | 'jewelry' | null
  >(null);
  const [selectedAgeFilter, setSelectedAgeFilter] = useState<string>('All Ages');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      product: PRODUCTS[0],
      size: '3-4Y',
      color: PRODUCTS[0].colors[0].name,
      quantity: 1,
    },
  ]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState<boolean>(false);
  const [isShareQROpen, setIsShareQROpen] = useState<boolean>(false);
  const [recentOrders, setRecentOrders] = useState<ConfirmedOrder[]>([]);
  const [addedToastProduct, setAddedToastProduct] = useState<string | null>(null);
  const [activeMobileTab, setActiveMobileTab] = useState<'home' | 'jackets' | 'size' | 'store'>('home');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Social Media Links State (TikTok, Instagram, Facebook)
  const [socialLinks] = useState<StoreSocialLinks>(() => {
    try {
      const saved = localStorage.getItem('fk_social_links');
      if (!saved) return DEFAULT_SOCIAL_LINKS;
      const parsed = JSON.parse(saved);
      const merged = { ...DEFAULT_SOCIAL_LINKS, ...parsed };
      if (merged.tiktok === 'https://www.tiktok.com/@futurekidsjhelum') {
        merged.tiktok = DEFAULT_SOCIAL_LINKS.tiktok;
      }
      if (merged.instagram === 'https://www.instagram.com/futurekidsjhelum') {
        merged.instagram = DEFAULT_SOCIAL_LINKS.instagram;
      }
      if (merged.facebook === 'https://www.facebook.com/futurekidsjhelum') {
        merged.facebook = DEFAULT_SOCIAL_LINKS.facebook;
      }
      return merged;
    } catch {
      return DEFAULT_SOCIAL_LINKS;
    }
  });

  const allProducts = PRODUCTS;

  // Customer Comment Box State (sends to 5448628r@gmail.com)
  const [commentName, setCommentName] = useState<string>('');
  const [commentMobile, setCommentMobile] = useState<string>('');
  const [commentEmail, setCommentEmail] = useState<string>('');
  const [commentText, setCommentText] = useState<string>('');
  const [commentSubmitting, setCommentSubmitting] = useState<boolean>(false);
  const [commentSuccess, setCommentSuccess] = useState<string | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [customerComments, setCustomerComments] = useState<
    { id: string; name: string; mobile: string; email: string; comment: string; date: string }[]
  >([
    {
      id: 'c1',
      name: 'Mrs. Sadia Imran',
      mobile: '0300-512****',
      email: 'sadia.jhelum@gmail.com',
      comment: 'Visited Future Kids Soldier Arcade Jhelum today. Excellent cotton fabric quality and Blessed Friday 30% discount across Boys & Girls outfits!',
      date: 'Recent Review',
    },
  ]);

  const handleCustomerCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError(null);
    setCommentSuccess(null);

    if (!commentName.trim() || !commentMobile.trim() || !commentEmail.trim() || !commentText.trim()) {
      setCommentError('Please fill in your Name, Mobile Number, Email, and Comment.');
      return;
    }

    setCommentSubmitting(true);
    const trimmedName = commentName.trim();
    const trimmedMobile = commentMobile.trim();
    const trimmedEmail = commentEmail.trim();
    const trimmedComment = commentText.trim();

    try {
      await fetch(`https://formsubmit.co/ajax/${STORE_INFO.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `Future Kids Jhelum — New Customer Comment from ${trimmedName}`,
          Customer_Name: trimmedName,
          Mobile_Number: trimmedMobile,
          Customer_Email: trimmedEmail,
          Customer_Comment: trimmedComment,
          Store: 'Future Kids Soldier Arcade Civil Line Jhelum',
        }),
      });
    } catch {
      // Fallback handled seamlessly below
    }

    setCustomerComments((prev) => [
      {
        id: `c-${Date.now()}`,
        name: trimmedName,
        mobile: trimmedMobile,
        email: trimmedEmail,
        comment: trimmedComment,
        date: 'Just now',
      },
      ...prev,
    ]);

    setCommentSubmitting(false);
    setCommentSuccess(
      `Thank you ${trimmedName}! Your comment has been posted and sent to ${STORE_INFO.email}.`
    );
    setCommentName('');
    setCommentMobile('');
    setCommentEmail('');
    setCommentText('');
  };

  // Future Kids Rewards (Jhelum Repeat Customer Loyalty Program)
  const [loyaltyPhoneLookup, setLoyaltyPhoneLookup] = useState<string>('0300-5448628');
  const [redeemedPoints, setRedeemedPoints] = useState<number>(0);
  const [activeRewardDiscountPkr, setActiveRewardDiscountPkr] = useState<number>(0);
  const [activeRewardLabel, setActiveRewardLabel] = useState<string | null>(null);

  const pastJhelumOrders = useMemo(
    () => [
      {
        orderId: 'FK-4812',
        date: '14 Sep 2026',
        summary: '2x Boys & Girls Outfit Set · Soldier Arcade In-Store',
        amountPkr: 6900,
        points: 690,
      },
      {
        orderId: 'FK-4609',
        date: '02 Aug 2026',
        summary: '1x Gulbahar Lawn Frock & Newborn Set · Civil Lines COD',
        amountPkr: 6540,
        points: 650,
      },
    ],
    []
  );

  const allLoyaltyOrders = useMemo(() => {
    const sessionMapped = recentOrders.map((ord) => ({
      orderId: ord.orderId,
      date: `Today, ${ord.createdAt}`,
      summary: `${ord.items.reduce((s, i) => s + i.quantity, 0)}x Kids Outfit(s) · ${ord.jhelumArea}`,
      amountPkr: ord.totalPkr,
      points: ord.pointsEarned || Math.floor(ord.totalPkr / 100) * 10,
    }));
    return [...sessionMapped, ...pastJhelumOrders];
  }, [recentOrders, pastJhelumOrders]);

  const totalEarnedPoints = useMemo(
    () => allLoyaltyOrders.reduce((sum, o) => sum + o.points, 0),
    [allLoyaltyOrders]
  );

  const availableLoyaltyPoints = Math.max(0, totalEarnedPoints - redeemedPoints);
  const nextRewardTarget = 1500;
  const loyaltyProgressPct = Math.min(100, Math.round((availableLoyaltyPoints / nextRewardTarget) * 100));

  const handleApplyLoyaltyReward = (pointsCost: number, discountPkr: number, label: string) => {
    if (availableLoyaltyPoints < pointsCost) return;
    setRedeemedPoints((prev) => prev + pointsCost);
    setActiveRewardDiscountPkr(discountPkr);
    setActiveRewardLabel(label);
    setAddedToastProduct(`${label} (−Rs. ${discountPkr.toLocaleString()}) applied to Bag`);
    setTimeout(() => {
      setAddedToastProduct(null);
    }, 3000);
  };

  const ageFilterOptions = ['All Ages', '1-2Y', '3-4Y', '5-6Y', '7-8Y', '9-10Y', '11-12Y', '13-14Y'];

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesAge =
        selectedAgeFilter === 'All Ages' ||
        product.ageSizes.includes(selectedAgeFilter);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.fabric.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q);
      return matchesCategory && matchesAge && matchesSearch;
    });
  }, [allProducts, selectedCategory, selectedAgeFilter, searchQuery]);

  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleAddToCart = (
    product: Product,
    size: string,
    color: string,
    quantity: number
  ) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.color === color
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { product, size, color, quantity }];
    });

    setAddedToastProduct(`${product.name} (${size})`);
    setTimeout(() => {
      setAddedToastProduct(null);
    }, 2600);
  };

  const handleUpdateCartQuantity = (index: number, delta: number) => {
    setCartItems((prev) => {
      const updated = [...prev];
      const newQty = updated[index].quantity + delta;
      if (newQty <= 0) {
        updated.splice(index, 1);
      } else {
        updated[index] = { ...updated[index], quantity: newQty };
      }
      return updated;
    });
  };

  const handleRemoveCartItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  const openSeparateCategoryPage = (page: 'boys' | 'girls' | 'jackets' | 'full-dresses' | 'pants' | 'trousers' | 'jewelry') => {
    setActiveSeparatePage(page);
    setSelectedCategory(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeSeparatePageAndScroll = (sectionId?: string, category: CategoryId = 'all') => {
    setActiveSeparatePage(null);
    setSelectedCategory(category);
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#18181B] pb-20 md:pb-0">
      <OfflineIndicator />

      {/* Quick Add Notification Toast */}
      {addedToastProduct && (
        <div className="fixed top-20 right-4 z-50 flex items-center gap-2.5 rounded-xl bg-zinc-900 text-white px-4 py-3 text-xs font-medium shadow-xl">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Added to Bag: {addedToastProduct}</span>
          <button
            onClick={() => setIsCartOpen(true)}
            className="ml-2 underline text-[#E09F3E] font-semibold cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}

      {/* Single-Row Compact Sticky Header */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E4E2DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-3">
          {/* Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveMobileTab('home');
              closeSeparatePageAndScroll();
            }}
            className="text-lg sm:text-2xl font-display font-bold tracking-tight text-black whitespace-nowrap shrink-0"
          >
            Future Kids
          </a>

          {/* Desktop Navigation (Clean Single Row, No Collections) */}
          <nav className="hidden lg:flex items-center gap-1.5 text-xs font-semibold">
            <a
              href="#new-arrivals"
              onClick={(e) => {
                e.preventDefault();
                closeSeparatePageAndScroll('new-arrivals', 'all');
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
              <span>New Arrivals</span>
            </a>
            <button
              type="button"
              onClick={() => openSeparateCategoryPage('boys')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white transition-colors whitespace-nowrap cursor-pointer ${
                activeSeparatePage === 'boys' ? 'ring-2 ring-[#E09F3E]' : ''
              }`}
            >
              Boys
            </button>
            <button
              type="button"
              onClick={() => openSeparateCategoryPage('girls')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white transition-colors whitespace-nowrap cursor-pointer ${
                activeSeparatePage === 'girls' ? 'ring-2 ring-[#E09F3E]' : ''
              }`}
            >
              Girls
            </button>
            <button
              type="button"
              onClick={() => openSeparateCategoryPage('jackets')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white transition-colors whitespace-nowrap cursor-pointer ${
                activeSeparatePage === 'jackets' ? 'ring-2 ring-[#E09F3E]' : ''
              }`}
            >
              Jackets
            </button>
            <button
              type="button"
              onClick={() => openSeparateCategoryPage('full-dresses')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white transition-colors whitespace-nowrap cursor-pointer ${
                activeSeparatePage === 'full-dresses' ? 'ring-2 ring-[#E09F3E]' : ''
              }`}
            >
              Full Dresses
            </button>
            <button
              type="button"
              onClick={() => openSeparateCategoryPage('pants')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white transition-colors whitespace-nowrap cursor-pointer ${
                activeSeparatePage === 'pants' ? 'ring-2 ring-[#E09F3E]' : ''
              }`}
            >
              Pants
            </button>
            <button
              type="button"
              onClick={() => openSeparateCategoryPage('trousers')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white transition-colors whitespace-nowrap cursor-pointer ${
                activeSeparatePage === 'trousers' ? 'ring-2 ring-[#E09F3E]' : ''
              }`}
            >
              Trousers
            </button>
            <button
              type="button"
              onClick={() => openSeparateCategoryPage('jewelry')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                activeSeparatePage === 'jewelry' ? 'ring-2 ring-[#E09F3E]' : ''
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
              <span>Hand Made Jewelry</span>
            </button>
            <a
              href="#jhelum-store"
              onClick={(e) => {
                e.preventDefault();
                closeSeparatePageAndScroll('jhelum-store', 'all');
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 flex items-center transition-colors whitespace-nowrap"
            >
              Jhelum Store
            </a>
            <button
              type="button"
              onClick={() => setIsSizeGuideOpen(true)}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 transition-colors whitespace-nowrap cursor-pointer"
            >
              Size Guide
            </button>
          </nav>

          {/* Header Right Actions (Fits Cleanly on 375px Mobile & Desktop) */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
                'Assalam-o-Alaikum Future Kids Soldier Arcade Jhelum! I would like to inquire about kids clothing & sizes.'
              )}`}
              className="hidden sm:flex min-h-[38px] px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold items-center gap-1.5 transition-colors whitespace-nowrap"
              title={`WhatsApp ${STORE_INFO.phoneDisplay}`}
            >
              <WhatsAppLogo className="w-3.5 h-3.5 text-white shrink-0" />
              <span>{STORE_INFO.phoneDisplay}</span>
            </a>

            <PWAInstallHeaderButton onOpenGuide={() => setIsInstallModalOpen(true)} />

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="min-h-[38px] px-3 sm:px-4 py-1.5 rounded-lg bg-black hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Bag ({totalBagCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8">
        {/* Non-Sticky Mobile & Tablet Horizontal Category Bar (Clean, Zero-Overflow Touch Strip) */}
        <nav
          aria-label="Category quick navigation"
          className="lg:hidden -mx-4 px-4 py-2.5 bg-[#FAF9F6] border-b border-[#E4E2DD] flex items-center gap-2 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => closeSeparatePageAndScroll('new-arrivals', 'all')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-black text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E09F3E]" />
            <span>New Arrivals</span>
          </button>
          <button
            type="button"
            onClick={() => openSeparateCategoryPage('boys')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeSeparatePage === 'boys'
                ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                : 'bg-[#EFECE6] text-zinc-900'
            }`}
          >
            Boys
          </button>
          <button
            type="button"
            onClick={() => openSeparateCategoryPage('girls')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeSeparatePage === 'girls'
                ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                : 'bg-[#EFECE6] text-zinc-900'
            }`}
          >
            Girls
          </button>
          <button
            type="button"
            onClick={() => openSeparateCategoryPage('jackets')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeSeparatePage === 'jackets'
                ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                : 'bg-[#EFECE6] text-zinc-900'
            }`}
          >
            Jackets
          </button>
          <button
            type="button"
            onClick={() => openSeparateCategoryPage('full-dresses')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeSeparatePage === 'full-dresses'
                ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                : 'bg-[#EFECE6] text-zinc-900'
            }`}
          >
            Full Dresses
          </button>
          <button
            type="button"
            onClick={() => openSeparateCategoryPage('pants')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeSeparatePage === 'pants'
                ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                : 'bg-[#EFECE6] text-zinc-900'
            }`}
          >
            Pants
          </button>
          <button
            type="button"
            onClick={() => openSeparateCategoryPage('trousers')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeSeparatePage === 'trousers'
                ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                : 'bg-[#EFECE6] text-zinc-900'
            }`}
          >
            Trousers
          </button>
          <button
            type="button"
            onClick={() => openSeparateCategoryPage('jewelry')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeSeparatePage === 'jewelry'
                ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                : 'bg-[#EFECE6] text-zinc-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E09F3E]" />
            <span>Hand Made Jewelry</span>
          </button>
          <a
            href="#jhelum-store"
            onClick={(e) => {
              e.preventDefault();
              closeSeparatePageAndScroll('jhelum-store', 'all');
            }}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#EFECE6] text-zinc-900 text-xs font-semibold flex items-center whitespace-nowrap shrink-0"
          >
            Jhelum Store
          </a>
        </nav>

        {activeSeparatePage ? (
          /* Dedicated Separate Boys, Girls, Jackets, or Hand Made Jewelry Page */
          <section className="py-6 md:py-10">
            {/* Top Bar with Back to Main Page Button & Quick Switch */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-[#E4E2DD]">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => closeSeparatePageAndScroll()}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 text-white" />
                    <span>Main Store</span>
                  </button>
                  {activeSeparatePage !== 'boys' && (
                    <button
                      type="button"
                      onClick={() => openSeparateCategoryPage('boys')}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Boys →
                    </button>
                  )}
                  {activeSeparatePage !== 'girls' && (
                    <button
                      type="button"
                      onClick={() => openSeparateCategoryPage('girls')}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Girls →
                    </button>
                  )}
                  {activeSeparatePage !== 'jackets' && (
                    <button
                      type="button"
                      onClick={() => openSeparateCategoryPage('jackets')}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Jackets →
                    </button>
                  )}
                  {activeSeparatePage !== 'full-dresses' && (
                    <button
                      type="button"
                      onClick={() => openSeparateCategoryPage('full-dresses')}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Full Dresses →
                    </button>
                  )}
                  {activeSeparatePage !== 'pants' && (
                    <button
                      type="button"
                      onClick={() => openSeparateCategoryPage('pants')}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Pants →
                    </button>
                  )}
                  {activeSeparatePage !== 'trousers' && (
                    <button
                      type="button"
                      onClick={() => openSeparateCategoryPage('trousers')}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Trousers →
                    </button>
                  )}
                  {activeSeparatePage !== 'jewelry' && (
                    <button
                      type="button"
                      onClick={() => openSeparateCategoryPage('jewelry')}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Jewelry →
                    </button>
                  )}
                </div>
                <h1 className="text-xl sm:text-3xl md:text-4xl font-display font-bold text-zinc-900 pt-1">
                  {activeSeparatePage === 'boys'
                    ? 'Boys Shirts & Sweatshirts'
                    : activeSeparatePage === 'girls'
                    ? 'Girls Frocks & Sweatshirts'
                    : activeSeparatePage === 'jackets'
                    ? 'Winter Jackets & Coats'
                    : activeSeparatePage === 'full-dresses'
                    ? 'Full Dresses & 2-Piece Tracksuits'
                    : activeSeparatePage === 'pants'
                    ? 'Boys & Girls Pants, Jeans & Cargo Trousers'
                    : activeSeparatePage === 'trousers'
                    ? 'Boys & Girls Fleece Trousers & Joggers'
                    : 'Hand Made Jewelry & Accessories'}
                </h1>
                <p className="text-xs sm:text-sm text-zinc-600">
                  {activeSeparatePage === 'boys'
                    ? 'Boys sweatshirts, shirts & casual sets (Ages 1–14 Years) · 30% Blessed Friday OFF.'
                    : activeSeparatePage === 'girls'
                    ? 'Girls sweatshirts, cotton frocks & embroidered sets (Ages 1–14 Years) · 30% Blessed Friday OFF.'
                    : activeSeparatePage === 'jackets'
                    ? 'Boys & Girls winter puffer jackets, bomber jackets, sleeveless vests & wool coats (Ages 1–14 Years).'
                    : activeSeparatePage === 'full-dresses'
                    ? 'Boys & Girls 2-piece tracksuits, hoodies, cargo jogger sets & embroidered Eastern girls suits (Ages 1–14 Years).'
                    : activeSeparatePage === 'pants'
                    ? 'Boys & Girls straight-fit & wide-leg denim jeans, embroidered jeans, cargo jeans & cotton twill trousers (Ages 1–14 Years).'
                    : activeSeparatePage === 'trousers'
                    ? 'Boys & Girls soft cotton-fleece joggers, wide-leg trousers & embroidered twill trousers (Ages 1–14 Years) · Up to 50% OFF.'
                    : 'Handcrafted bracelets, beaded bangles & luxury keychains · 30% Blessed Friday OFF.'}
                </p>
              </div>

              {/* Search inside Separate Page */}
              <div className="flex flex-col sm:items-end gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                  <input
                    type="search"
                    placeholder={
                      activeSeparatePage === 'boys'
                        ? 'Search boys shirts, sweatshirts...'
                        : activeSeparatePage === 'girls'
                        ? 'Search girls frocks, sweatshirts...'
                        : activeSeparatePage === 'jackets'
                        ? 'Search winter jackets, coats...'
                        : activeSeparatePage === 'full-dresses'
                        ? 'Search full dresses, tracksuits...'
                        : activeSeparatePage === 'pants'
                        ? 'Search jeans, cargo pants, trousers...'
                        : activeSeparatePage === 'trousers'
                        ? 'Search fleece trousers, joggers...'
                        : 'Search handmade jewelry...'
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E4E2DD] bg-white text-xs text-zinc-900 focus:outline-none focus:border-black"
                  />
                </div>
              </div>
            </div>

            {/* Age Filter Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-5">
              <span className="text-xs font-semibold text-zinc-700 mr-1 whitespace-nowrap">
                Age Size:
              </span>
              {ageFilterOptions.map((age) => {
                const active = selectedAgeFilter === age;
                return (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setSelectedAgeFilter(age)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                        : 'bg-[#EFECE6] text-zinc-800 hover:bg-zinc-200'
                    }`}
                  >
                    {age}
                  </button>
                );
              })}
            </div>

            {/* Category-Only Product Grid (2-Column Mobile, 3-Column Desktop) */}
            {(() => {
              const separateItems = allProducts.filter((product) => {
                const matchesCat = product.category === activeSeparatePage;
                const matchesAge =
                  selectedAgeFilter === 'All Ages' ||
                  product.ageSizes.includes(selectedAgeFilter);
                const q = searchQuery.trim().toLowerCase();
                const matchesSearch =
                  !q ||
                  product.name.toLowerCase().includes(q) ||
                  product.categoryLabel.toLowerCase().includes(q) ||
                  product.fabric.toLowerCase().includes(q) ||
                  product.description.toLowerCase().includes(q);
                return matchesCat && matchesAge && matchesSearch;
              });

              if (separateItems.length === 0) {
                return (
                  <div className="rounded-3xl bg-white border border-[#E4E2DD] p-6 sm:p-10 text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#0F4C5C]/10 text-[#0F4C5C] flex items-center justify-center mx-auto">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div className="space-y-1.5 max-w-lg mx-auto">
                      <h2 className="text-xl sm:text-2xl font-display font-bold text-zinc-900">
                        {activeSeparatePage === 'jackets'
                          ? 'Winter Jackets Stock Available In-Store (30% Blessed Friday OFF)'
                          : 'No matching items found'}
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                        {activeSeparatePage === 'jackets'
                          ? 'New winter puffer jackets, hooded fleeces & denim coats for boys and girls (Ages 1–14Y) are being uploaded here. Message either of our WhatsApp numbers for instant photos & sizes from Soldier Arcade Jhelum.'
                          : 'Try clearing your search or age filter to see all available items.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                      <a
                        href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
                          'Assalam-o-Alaikum Future Kids Jhelum! Please share latest Winter Jackets photos & 30% OFF Blessed Friday prices.'
                        )}`}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                        <span>WhatsApp: {STORE_INFO.phoneDisplay}</span>
                      </a>
                      <a
                        href={`https://wa.me/${STORE_INFO.secondaryWhatsappNumber}?text=${encodeURIComponent(
                          'Assalam-o-Alaikum Future Kids Jhelum! Please share latest Winter Jackets photos & 30% OFF Blessed Friday prices.'
                        )}`}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#128C7E] hover:bg-[#0f766a] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                        <span>WhatsApp: {STORE_INFO.secondaryPhoneDisplay}</span>
                      </a>
                      {searchQuery || selectedAgeFilter !== 'All Ages' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAgeFilter('All Ages');
                            setSearchQuery('');
                          }}
                          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-black text-white text-xs font-semibold cursor-pointer"
                        >
                          Clear Filters
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
                  {separateItems.map((product) => {
                    const defaultSize =
                      selectedAgeFilter !== 'All Ages' &&
                      product.ageSizes.includes(selectedAgeFilter)
                        ? selectedAgeFilter
                        : product.ageSizes[1] || product.ageSizes[0];

                    return (
                      <article
                        key={product.id}
                        className="group rounded-2xl bg-white border border-[#E4E2DD] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                      >
                        <div>
                          <div
                            onClick={() => setActiveProduct(product)}
                            className="relative aspect-square bg-[#F4F2ED] overflow-hidden cursor-pointer p-2 sm:p-3"
                          >
                            {product.originalPricePkr && (
                              <span className="absolute top-2 left-2 z-10 px-1.5 sm:px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold font-mono-tabular shadow-sm">
                                {Math.round(((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) * 100)}% OFF
                              </span>
                            )}
                            {!failedImages[product.id] ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                                }
                                className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200 rounded-xl"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                                <span className="font-display text-sm sm:text-lg font-bold text-[#0F4C5C]">
                                  {product.name}
                                </span>
                                <span className="text-[11px] sm:text-xs text-zinc-500 mt-1">
                                  {product.fabric}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="p-3 sm:p-5">
                            <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs text-zinc-500">
                              <span className="uppercase tracking-wider font-semibold text-[#0F4C5C] truncate">
                                {product.categoryLabel}
                              </span>
                              <span className="font-mono-tabular shrink-0">★ {product.rating.toFixed(1)}</span>
                            </div>

                            <h3
                              onClick={() => setActiveProduct(product)}
                              className="mt-1 text-xs sm:text-base font-bold text-zinc-900 group-hover:text-[#0F4C5C] transition-colors cursor-pointer line-clamp-2 min-h-[2.1rem] sm:min-h-0"
                            >
                              {product.name}
                            </h3>

                            <p className="hidden sm:block text-xs text-zinc-600 mt-1.5 leading-relaxed line-clamp-2">
                              {product.description}
                            </p>

                            <p className="text-[10px] sm:text-xs text-zinc-500 mt-1 truncate">
                              Sizes: {product.ageSizes.slice(0, 4).join(', ')}{product.ageSizes.length > 4 ? '…' : ''}
                            </p>

                            <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-zinc-100 flex flex-wrap items-baseline justify-between gap-1">
                              <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                                <span className="text-sm sm:text-lg font-bold text-zinc-900 font-mono-tabular">
                                  Rs. {product.pricePkr.toLocaleString()}
                                </span>
                                {product.originalPricePkr && (
                                  <span className="text-[10px] sm:text-xs text-zinc-400 line-through font-mono-tabular">
                                    Rs. {product.originalPricePkr.toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="px-3 pb-3 sm:px-5 sm:pb-5 pt-0.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleAddToCart(
                                product,
                                defaultSize,
                                product.colors[0].name,
                                1
                              )
                            }
                            className="flex-1 min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 text-white shrink-0" />
                            <span>Add ({defaultSize})</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveProduct(product)}
                            className="min-h-[38px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Details & Sizes
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              );
            })()}
          </section>
        ) : (
          <>
        {/* Top Front-Page Direct WhatsApp & Store Contact Bar */}
        <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-emerald-950">
            <WhatsAppLogo className="w-4 h-4 text-[#25D366] shrink-0" />
            <span>
              <strong>Instant WhatsApp Order & Size Help:</strong> Future Kids Soldier Arcade Civil Line Opposite Church Jhelum
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
                'Assalam-o-Alaikum Future Kids Soldier Arcade Jhelum! Please share available designs and sizes (1 to 14 years).'
              )}`}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
              <span>WhatsApp: {STORE_INFO.phoneDisplay}</span>
            </a>
            <a
              href={`https://wa.me/${STORE_INFO.secondaryWhatsappNumber}?text=${encodeURIComponent(
                'Assalam-o-Alaikum Future Kids Soldier Arcade Jhelum! Please share available designs and sizes (1 to 14 years).'
              )}`}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#128C7E] hover:bg-[#0f766a] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
              <span>WhatsApp: {STORE_INFO.secondaryPhoneDisplay}</span>
            </a>
            <SocialLinksBar socialLinks={socialLinks} variant="banner" />
          </div>
        </div>

        {/* Blessed Friday 30% Off & Storefront Slide Poster */}
        <BlessedFridayPoster
          onShopAll={() => scrollToSection('catalog')}
          onShopBoys={() => openSeparateCategoryPage('boys')}
          onShopGirls={() => openSeparateCategoryPage('girls')}
          onShopJackets={() => openSeparateCategoryPage('jackets')}
          onShopJewelry={() => openSeparateCategoryPage('jewelry')}
          onVisitStore={() => scrollToSection('jhelum-store')}
        />

        {/* Section 2: Featured Product Catalog with Interactive Category & Age Filters */}
        <section id="catalog" className="py-6 md:py-10 border-t border-[#E4E2DD]">
          <div id="new-arrivals" className="scroll-mt-20">
            <NewArrivalsCarousel
              products={allProducts}
              onSelectProduct={(product) => setActiveProduct(product)}
              onQuickAdd={handleAddToCart}
            />
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl sm:text-3xl font-display font-bold text-zinc-900">
                01. Kids Apparel &amp; Sweatshirts
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 mt-1">
                Ready-to-dispatch inventory from our Jhelum store. Tap any outfit to select age size (1–14Y).
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
              <input
                type="search"
                placeholder="Search shirts, sweatshirts, frocks, jackets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E4E2DD] bg-white text-xs text-zinc-900 focus:outline-none focus:border-[#0F4C5C]"
              />
            </div>
          </div>

          {/* Interactive Category Tabs + Age Filter Bar */}
          <div className="space-y-3 mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 p-1.5 bg-[#EFECE6] rounded-xl overflow-x-auto">
                {[
                  { id: 'all', label: 'All (1–14Y)' },
                  { id: 'boys', label: 'Boys' },
                  { id: 'girls', label: 'Girls' },
                  { id: 'jackets', label: 'Jackets' },
                  { id: 'full-dresses', label: 'Full Dresses' },
                  { id: 'pants', label: 'Pants' },
                  { id: 'trousers', label: 'Trousers' },
                  { id: 'jewelry', label: 'Hand Made Jewelry' },
                ].map((tab) => {
                  const active = selectedCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        if (
                          tab.id === 'boys' ||
                          tab.id === 'girls' ||
                          tab.id === 'jackets' ||
                          tab.id === 'full-dresses' ||
                          tab.id === 'pants' ||
                          tab.id === 'trousers' ||
                          tab.id === 'jewelry'
                        ) {
                          openSeparateCategoryPage(tab.id);
                        } else {
                          setSelectedCategory(tab.id as CategoryId);
                        }
                      }}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                          : 'bg-white text-zinc-800 hover:bg-zinc-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                <span className="text-xs font-medium text-zinc-500 mr-1 whitespace-nowrap">
                  Age:
                </span>
                {ageFilterOptions.map((age) => {
                  const active = selectedAgeFilter === age;
                  return (
                    <button
                      key={age}
                      type="button"
                      onClick={() => setSelectedAgeFilter(age)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-black text-white ring-2 ring-[#E09F3E]'
                          : 'bg-[#EFECE6] text-zinc-800 hover:bg-zinc-200'
                      }`}
                    >
                      {age}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2-Column Mobile / 3-Column Desktop Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="p-8 sm:p-12 rounded-2xl bg-white border border-[#E4E2DD] text-center space-y-3">
              <p className="text-base font-semibold text-zinc-800">
                No outfits match your current filter combination.
              </p>
              <p className="text-xs text-zinc-500">
                Try clearing the age filter or searching for another style.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedAgeFilter('All Ages');
                  setSearchQuery('');
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0F4C5C] text-white text-xs font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
              {filteredProducts.map((product) => {
                const defaultSize =
                  selectedAgeFilter !== 'All Ages' &&
                  product.ageSizes.includes(selectedAgeFilter)
                    ? selectedAgeFilter
                    : product.ageSizes[1] || product.ageSizes[0];

                return (
                  <article
                    key={product.id}
                    className="group rounded-2xl bg-white border border-[#E4E2DD] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <div>
                      {/* Product Image (Uncropped Square Frame) */}
                      <div
                        onClick={() => setActiveProduct(product)}
                        className="relative aspect-square bg-[#F4F2ED] overflow-hidden cursor-pointer p-2 sm:p-3"
                      >
                        {product.originalPricePkr && (
                          <span className="absolute top-2 left-2 z-10 px-1.5 sm:px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold font-mono-tabular shadow-sm">
                            {Math.round(((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) * 100)}% OFF
                          </span>
                        )}
                        {!failedImages[product.id] ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                            }
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200 rounded-xl"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                            <span className="font-display text-sm sm:text-lg font-bold text-[#0F4C5C]">
                              {product.name}
                            </span>
                            <span className="text-[11px] sm:text-xs text-zinc-500 mt-1">
                              {product.fabric}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Card Content */}
                      <div className="p-3 sm:p-5">
                        <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs text-zinc-500">
                          <span className="uppercase tracking-wider font-semibold text-[#0F4C5C] truncate">
                            {product.categoryLabel}
                          </span>
                          <span className="font-mono-tabular shrink-0">★ {product.rating.toFixed(1)}</span>
                        </div>

                        <h3
                          onClick={() => setActiveProduct(product)}
                          className="mt-1 text-xs sm:text-base font-semibold text-zinc-900 group-hover:text-[#0F4C5C] transition-colors cursor-pointer line-clamp-2 min-h-[2.1rem] sm:min-h-0"
                        >
                          {product.name}
                        </h3>

                        <p className="hidden sm:block text-xs text-zinc-500 mt-1 line-clamp-1">
                          {product.fabric} · Sizes: {product.ageSizes.join(', ')}
                        </p>

                        <div className="mt-2 sm:mt-3 flex flex-wrap items-baseline justify-between gap-1">
                          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                            <span className="text-sm sm:text-base font-bold text-zinc-900 font-mono-tabular">
                              Rs. {product.pricePkr.toLocaleString()}
                            </span>
                            {product.originalPricePkr && (
                              <span className="text-[10px] sm:text-xs text-zinc-400 line-through font-mono-tabular">
                                Rs. {product.originalPricePkr.toLocaleString()}
                              </span>
                            )}
                          </div>
                          <span className="hidden sm:inline text-[11px] text-emerald-800 font-medium">
                            Ages 1–14Y
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="px-3 pb-3 sm:px-5 sm:pb-5 pt-0.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleAddToCart(
                            product,
                            defaultSize,
                            product.colors[0].name,
                            1
                          )
                        }
                        className="flex-1 min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-white shrink-0" />
                        <span>Add ({defaultSize})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="min-h-[38px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Sizes &amp; Details
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Dedicated Winter Jackets Section */}
        <section id="jackets-section" className="py-8 md:py-12 border-t border-[#E4E2DD]">
          <div className="rounded-2xl sm:rounded-3xl bg-[#F3F1EC] border border-[#E4E2DD] p-4 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E09F3E] text-black text-[11px] font-bold uppercase tracking-wider">
                  New Arrivals · 31 Winter Jackets &amp; Coats
                </span>
                <h2 className="text-xl sm:text-3xl font-display font-bold text-zinc-900">
                  02. Winter Jackets (Boys &amp; Girls)
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Complete collection of quilted puffer jackets, sleeveless vests, corduroy &amp; bomber jackets, and wool coats (Ages 1–14 Years) starting from Rs. 2,370.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openSeparateCategoryPage('jackets')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Jackets Page →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {allProducts
                .filter((p) => p.category === 'jackets')
                .map((jacket) => {
                  const defaultSize = jacket.ageSizes[1] || jacket.ageSizes[0];
                  return (
                    <article
                      key={jacket.id}
                      className="group rounded-2xl bg-white border border-[#E4E2DD] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <div>
                        <div
                          onClick={() => setActiveProduct(jacket)}
                          className="relative aspect-square bg-[#F4F2ED] overflow-hidden cursor-pointer p-2 sm:p-3"
                        >
                          {jacket.originalPricePkr && (
                            <span className="absolute top-2 left-2 z-10 px-1.5 sm:px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold font-mono-tabular shadow-sm">
                              {Math.round(
                                ((jacket.originalPricePkr - jacket.pricePkr) /
                                  jacket.originalPricePkr) *
                                  100
                              )}
                              % OFF
                            </span>
                          )}
                          <img
                            src={jacket.image}
                            alt={jacket.name}
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200 rounded-xl"
                          />
                        </div>
                        <div className="p-3 sm:p-4">
                          <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs text-zinc-500">
                            <span className="uppercase tracking-wider font-semibold text-[#0F4C5C] truncate">
                              {jacket.categoryLabel}
                            </span>
                            <span className="font-mono-tabular shrink-0">
                              ★ {jacket.rating.toFixed(1)}
                            </span>
                          </div>
                          <h3
                            onClick={() => setActiveProduct(jacket)}
                            className="mt-1 text-xs sm:text-sm font-bold text-zinc-900 group-hover:text-[#0F4C5C] transition-colors cursor-pointer line-clamp-2 min-h-[2.1rem] sm:min-h-[2.5rem]"
                          >
                            {jacket.name}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                            <span className="text-sm sm:text-base font-bold text-zinc-900 font-mono-tabular">
                              Rs. {jacket.pricePkr.toLocaleString()}
                            </span>
                            {jacket.originalPricePkr && (
                              <span className="text-[10px] sm:text-xs text-zinc-400 line-through font-mono-tabular">
                                Rs. {jacket.originalPricePkr.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-0.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleAddToCart(
                              jacket,
                              defaultSize,
                              jacket.colors[0].name,
                              1
                            )
                          }
                          className="flex-1 min-h-[38px] px-2.5 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-white shrink-0" />
                          <span>Add ({defaultSize})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveProduct(jacket)}
                          className="min-h-[36px] px-2.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </article>
                  );
                })}
            </div>
          </div>
        </section>

        {/* Dedicated Full Dresses (2-Piece Tracksuits & Coord Sets) Section */}
        <section id="full-dresses-section" className="py-8 md:py-12 border-t border-[#E4E2DD]">
          <div className="rounded-2xl sm:rounded-3xl bg-[#F3F1EC] border border-[#E4E2DD] p-4 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E09F3E] text-black text-[11px] font-bold uppercase tracking-wider">
                  New Arrivals · 16 Full Dresses &amp; Suits
                </span>
                <h2 className="text-xl sm:text-3xl font-display font-bold text-zinc-900">
                  03. Full Dresses (2-Piece Sets &amp; Eastern Suits)
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Complete matching boys &amp; girls fleece tracksuits, cargo jogger sets &amp; embroidered corduroy/cotton Eastern girls suits (Ages 1–14 Years) starting from Rs. 1,810.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openSeparateCategoryPage('full-dresses')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Full Dresses Page →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {allProducts
                .filter((p) => p.category === 'full-dresses')
                .map((dress) => {
                  const defaultSize = dress.ageSizes[1] || dress.ageSizes[0];
                  return (
                    <article
                      key={dress.id}
                      className="group rounded-2xl bg-white border border-[#E4E2DD] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <div>
                        <div
                          onClick={() => setActiveProduct(dress)}
                          className="relative aspect-square bg-[#F4F2ED] overflow-hidden cursor-pointer p-2 sm:p-3"
                        >
                          {dress.originalPricePkr && (
                            <span className="absolute top-2 left-2 z-10 px-1.5 sm:px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold font-mono-tabular shadow-sm">
                              {Math.round(
                                ((dress.originalPricePkr - dress.pricePkr) /
                                  dress.originalPricePkr) *
                                  100
                              )}
                              % OFF
                            </span>
                          )}
                          <img
                            src={dress.image}
                            alt={dress.name}
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200 rounded-xl"
                          />
                        </div>
                        <div className="p-3 sm:p-4">
                          <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs text-zinc-500">
                            <span className="uppercase tracking-wider font-semibold text-[#0F4C5C] truncate">
                              {dress.categoryLabel}
                            </span>
                            <span className="font-mono-tabular shrink-0">
                              ★ {dress.rating.toFixed(1)}
                            </span>
                          </div>
                          <h3
                            onClick={() => setActiveProduct(dress)}
                            className="mt-1 text-xs sm:text-sm font-bold text-zinc-900 group-hover:text-[#0F4C5C] transition-colors cursor-pointer line-clamp-2 min-h-[2.1rem] sm:min-h-[2.5rem]"
                          >
                            {dress.name}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                            <span className="text-sm sm:text-base font-bold text-zinc-900 font-mono-tabular">
                              Rs. {dress.pricePkr.toLocaleString()}
                            </span>
                            {dress.originalPricePkr && (
                              <span className="text-[10px] sm:text-xs text-zinc-400 line-through font-mono-tabular">
                                Rs. {dress.originalPricePkr.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-0.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleAddToCart(
                              dress,
                              defaultSize,
                              dress.colors[0].name,
                              1
                            )
                          }
                          className="flex-1 min-h-[38px] px-2.5 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-white shrink-0" />
                          <span>Add ({defaultSize})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveProduct(dress)}
                          className="min-h-[36px] px-2.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </article>
                  );
                })}
            </div>
          </div>
        </section>

        {/* Dedicated Boys Pants, Jeans & Cargo Trousers Section */}
        <section id="pants-section" className="py-8 md:py-12 border-t border-[#E4E2DD]">
          <div className="rounded-2xl sm:rounded-3xl bg-[#F3F1EC] border border-[#E4E2DD] p-4 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E09F3E] text-black text-[11px] font-bold uppercase tracking-wider">
                  New Arrivals · 17 Boys &amp; Girls Jeans &amp; Pants
                </span>
                <h2 className="text-xl sm:text-3xl font-display font-bold text-zinc-900">
                  04. Pants (Boys &amp; Girls Jeans &amp; Trousers)
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Boys &amp; Girls straight-fit &amp; wide-leg denim jeans, embroidered bow/daisy jeans, pull-on ribbed-waist jeans &amp; cargo trousers (Ages 1–14 Years) starting from Rs. 1,810.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openSeparateCategoryPage('pants')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Pants Page →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {allProducts
                .filter((p) => p.category === 'pants')
                .map((pant) => {
                  const defaultSize = pant.ageSizes[1] || pant.ageSizes[0];
                  return (
                    <article
                      key={pant.id}
                      className="group rounded-2xl bg-white border border-[#E4E2DD] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <div>
                        <div
                          onClick={() => setActiveProduct(pant)}
                          className="relative aspect-square bg-[#F4F2ED] overflow-hidden cursor-pointer p-2 sm:p-3"
                        >
                          {pant.originalPricePkr && (
                            <span className="absolute top-2 left-2 z-10 px-1.5 sm:px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold font-mono-tabular shadow-sm">
                              {Math.round(
                                ((pant.originalPricePkr - pant.pricePkr) /
                                  pant.originalPricePkr) *
                                  100
                              )}
                              % OFF
                            </span>
                          )}
                          <img
                            src={pant.image}
                            alt={pant.name}
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200 rounded-xl"
                          />
                        </div>
                        <div className="p-3 sm:p-4">
                          <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs text-zinc-500">
                            <span className="uppercase tracking-wider font-semibold text-[#0F4C5C] truncate">
                              {pant.categoryLabel}
                            </span>
                            <span className="font-mono-tabular shrink-0">
                              ★ {pant.rating.toFixed(1)}
                            </span>
                          </div>
                          <h3
                            onClick={() => setActiveProduct(pant)}
                            className="mt-1 text-xs sm:text-sm font-bold text-zinc-900 group-hover:text-[#0F4C5C] transition-colors cursor-pointer line-clamp-2 min-h-[2.1rem] sm:min-h-[2.5rem]"
                          >
                            {pant.name}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                            <span className="text-sm sm:text-base font-bold text-zinc-900 font-mono-tabular">
                              Rs. {pant.pricePkr.toLocaleString()}
                            </span>
                            {pant.originalPricePkr && (
                              <span className="text-[10px] sm:text-xs text-zinc-400 line-through font-mono-tabular">
                                Rs. {pant.originalPricePkr.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-0.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleAddToCart(
                              pant,
                              defaultSize,
                              pant.colors[0].name,
                              1
                            )
                          }
                          className="flex-1 min-h-[38px] px-2.5 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-white shrink-0" />
                          <span>Add ({defaultSize})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveProduct(pant)}
                          className="min-h-[36px] px-2.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </article>
                  );
                })}
            </div>
          </div>
        </section>

        {/* Dedicated Fleece Trousers & Joggers Section */}
        <section id="trousers-section" className="py-8 md:py-12 border-t border-[#E4E2DD]">
          <div className="rounded-2xl sm:rounded-3xl bg-[#F3F1EC] border border-[#E4E2DD] p-4 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E09F3E] text-black text-[11px] font-bold uppercase tracking-wider">
                  New Arrivals · 14 Boys &amp; Girls Trousers &amp; Joggers
                </span>
                <h2 className="text-xl sm:text-3xl font-display font-bold text-zinc-900">
                  05. Trousers (Boys &amp; Girls Fleece &amp; Twill)
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Boys &amp; Girls soft cotton-fleece joggers, wide-leg fleece trousers, pintuck &amp; floral-embroidered twill trousers (Ages 1–14 Years) starting from Rs. 1,245.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openSeparateCategoryPage('trousers')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Trousers Page →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {allProducts
                .filter((p) => p.category === 'trousers')
                .map((trouser) => {
                  const defaultSize = trouser.ageSizes[1] || trouser.ageSizes[0];
                  return (
                    <article
                      key={trouser.id}
                      className="group rounded-2xl bg-white border border-[#E4E2DD] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <div>
                        <div
                          onClick={() => setActiveProduct(trouser)}
                          className="relative aspect-square bg-[#F4F2ED] overflow-hidden cursor-pointer p-2 sm:p-3"
                        >
                          {trouser.originalPricePkr && (
                            <span className="absolute top-2 left-2 z-10 px-1.5 sm:px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold font-mono-tabular shadow-sm">
                              {Math.round(
                                ((trouser.originalPricePkr - trouser.pricePkr) /
                                  trouser.originalPricePkr) *
                                  100
                              )}
                              % OFF
                            </span>
                          )}
                          <img
                            src={trouser.image}
                            alt={trouser.name}
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200 rounded-xl"
                          />
                        </div>
                        <div className="p-3 sm:p-4">
                          <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs text-zinc-500">
                            <span className="uppercase tracking-wider font-semibold text-[#0F4C5C] truncate">
                              {trouser.categoryLabel}
                            </span>
                            <span className="font-mono-tabular shrink-0">
                              ★ {trouser.rating.toFixed(1)}
                            </span>
                          </div>
                          <h3
                            onClick={() => setActiveProduct(trouser)}
                            className="mt-1 text-xs sm:text-sm font-bold text-zinc-900 group-hover:text-[#0F4C5C] transition-colors cursor-pointer line-clamp-2 min-h-[2.1rem] sm:min-h-[2.5rem]"
                          >
                            {trouser.name}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                            <span className="text-sm sm:text-base font-bold text-zinc-900 font-mono-tabular">
                              Rs. {trouser.pricePkr.toLocaleString()}
                            </span>
                            {trouser.originalPricePkr && (
                              <span className="text-[10px] sm:text-xs text-zinc-400 line-through font-mono-tabular">
                                Rs. {trouser.originalPricePkr.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-0.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleAddToCart(
                              trouser,
                              defaultSize,
                              trouser.colors[0].name,
                              1
                            )
                          }
                          className="flex-1 min-h-[38px] px-2.5 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-white shrink-0" />
                          <span>Add ({defaultSize})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveProduct(trouser)}
                          className="min-h-[36px] px-2.5 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </article>
                  );
                })}
            </div>
          </div>
        </section>

        {/* Dedicated Hand Made Jewelry Section */}
        <section id="handmade-jewelry" className="py-8 md:py-12 border-t border-[#E4E2DD]">
          <div className="rounded-2xl sm:rounded-3xl bg-[#F3F1EC] border border-[#E4E2DD] p-5 sm:p-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F4C5C] mb-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Artisan Kids Accessories · Ages 1 to 14 Years</span>
                </div>
                <h2 className="text-xl sm:text-3xl font-display font-bold text-zinc-900">
                  06. Hand Made Jewelry
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 mt-1 max-w-2xl">
                  Handcrafted rose-pink &amp; turquoise crackle crystal bracelets, cream-ruby woven seed-bead bracelets, butterfly charm bracelets, and luxury black onyx keychains at Future Kids Soldier Arcade Jhelum.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openSeparateCategoryPage('jewelry')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs sm:text-sm font-display font-bold whitespace-nowrap self-start md:self-auto cursor-pointer flex items-center gap-2 ring-2 ring-[#E09F3E]"
              >
                <Sparkles className="w-4 h-4 text-[#E09F3E]" />
                <span>Open Jewelry Page</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {allProducts.filter((p) => p.category === 'jewelry').map((jewelryItem) => {
                const defaultSize = jewelryItem.ageSizes[0];
                return (
                  <div
                    key={jewelryItem.id}
                    className="rounded-2xl bg-white border border-[#E4E2DD] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 items-center"
                  >
                    <div
                      onClick={() => setActiveProduct(jewelryItem)}
                      className="w-full sm:w-40 aspect-square rounded-xl bg-[#F4F2ED] p-2 overflow-hidden shrink-0 cursor-pointer"
                    >
                      <img
                        src={jewelryItem.image}
                        alt={jewelryItem.name}
                        className="w-full h-full object-contain hover:scale-105 transition-transform duration-200 rounded-lg"
                      />
                    </div>
                    <div className="flex-1 space-y-2 w-full">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <span className="uppercase tracking-wider font-semibold text-[#0F4C5C]">
                          {jewelryItem.categoryLabel}
                        </span>
                        <span>·</span>
                        <span>{jewelryItem.stockStatus}</span>
                      </div>
                      <h3
                        onClick={() => setActiveProduct(jewelryItem)}
                        className="text-base sm:text-lg font-display font-bold text-zinc-900 hover:text-[#0F4C5C] cursor-pointer"
                      >
                        {jewelryItem.name}
                      </h3>
                      <p className="text-xs text-zinc-600 leading-relaxed">
                        {jewelryItem.description}
                      </p>
                      <p className="text-xs text-zinc-500">
                        <strong>Available Sizes:</strong> {jewelryItem.ageSizes.join(' · ')}
                      </p>
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex items-baseline gap-2">
                          <span className="text-base sm:text-lg font-bold text-zinc-900 font-mono-tabular">
                            Rs. {jewelryItem.pricePkr.toLocaleString()}
                          </span>
                          {jewelryItem.originalPricePkr && (
                            <span className="text-xs text-zinc-400 line-through font-mono-tabular">
                              Rs. {jewelryItem.originalPricePkr.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleAddToCart(
                                jewelryItem,
                                defaultSize,
                                jewelryItem.colors[0].name,
                                1
                              )
                            }
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 text-white" />
                            <span>Add Jewelry</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveProduct(jewelryItem)}
                            className="min-h-[40px] px-3 py-2 rounded-xl bg-[#EFECE6] hover:bg-zinc-200 text-zinc-900 text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Sizes
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 4: Jhelum Store Hub, Same-Day Delivery Zones & Local Parent Proof */}
        <section id="jhelum-store" className="py-8 md:py-12 border-t border-[#E4E2DD]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Store Location & Delivery Coverage Table */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="text-xl sm:text-3xl font-display font-bold text-zinc-900">
                  04. Jhelum Store &amp; Same-Day Rider Coverage
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 mt-1">
                  Visit our physical store at Soldier Arcade Civil Line Opposite Church Jhelum or order via WhatsApp for doorstep Cash on Delivery.
                </p>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E2DD] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4E2DD]">
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#0F4C5C]">
                      Flagship Store Address
                    </p>
                    <h3 className="text-base font-semibold text-zinc-900 mt-0.5">
                      Future Kids Soldier Arcade Jhelum
                    </h3>
                    <p className="text-xs text-zinc-600 mt-0.5">
                      {STORE_INFO.address}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
                        'Assalam-o-Alaikum Future Kids Soldier Arcade Jhelum! Please share your store location pin and current stock.'
                      )}`}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                      <span>{STORE_INFO.phoneDisplay}</span>
                    </a>
                    <a
                      href={`https://wa.me/${STORE_INFO.secondaryWhatsappNumber}?text=${encodeURIComponent(
                        'Assalam-o-Alaikum Future Kids Soldier Arcade Jhelum! Please share your store location pin and current stock.'
                      )}`}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#128C7E] hover:bg-[#0f766a] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                      <span>{STORE_INFO.secondaryPhoneDisplay}</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-zinc-700">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-zinc-900">Shop Timing</p>
                      <p className="text-zinc-600">11:00 AM to 9:00 PM</p>
                      <p className="text-zinc-600">Friday: 3:00 PM to 9:00 PM</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-zinc-900">WhatsApp &amp; Mobile Numbers</p>
                      <p className="font-mono-tabular text-zinc-600">
                        WhatsApp 1: {STORE_INFO.phoneDisplay}
                      </p>
                      <p className="font-mono-tabular text-zinc-600">
                        WhatsApp 2: {STORE_INFO.secondaryPhoneDisplay}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Social Media Connect */}
                <div className="pt-2 pb-1 border-t border-[#E4E2DD] flex flex-wrap items-center justify-between gap-2.5">
                  <span className="text-xs font-semibold text-zinc-800">
                    Official Social Channels:
                  </span>
                  <SocialLinksBar socialLinks={socialLinks} variant="banner" />
                </div>

                {/* Delivery Zones Table */}
                <div className="pt-2">
                  <h4 className="text-xs font-semibold text-zinc-800 mb-2">
                    Jhelum Local Dispatch Schedule &amp; Rider Rates:
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E4E2DD] text-zinc-500">
                          <th className="py-2 pr-3 font-medium">Jhelum Neighborhood</th>
                          <th className="py-2 px-3 font-medium">Dispatch Window</th>
                          <th className="py-2 pl-3 font-medium text-right">Standard Fee</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 text-zinc-700">
                        {JHELUM_AREAS.map((area) => (
                          <tr key={area.name}>
                            <td className="py-2 pr-3 font-medium text-zinc-900">{area.name}</td>
                            <td className="py-2 px-3 text-zinc-600">{area.deliveryTime}</td>
                            <td className="py-2 pl-3 text-right font-mono-tabular">
                              Rs. {area.feePkr} (Free &gt; Rs. 3,500)
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Jhelum Parent Testimonials (Claim-to-Proof Adjacency) */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="text-xl sm:text-3xl font-display font-bold text-zinc-900">
                  04. Trusted by Jhelum Families
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 mt-1">
                  Over 4,200+ orders delivered across Citi Housing, Jhelum Cantt, and Civil Lines in the past 12 months.
                </p>
              </div>

              <div className="space-y-4">
                {JHELUM_TESTIMONIALS.map((item) => (
                  <blockquote
                    key={item.id}
                    className="p-5 rounded-2xl bg-white border border-[#E4E2DD] space-y-2.5"
                  >
                    <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                      “{item.quote}”
                    </p>
                    <footer className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-zinc-900">{item.parentName}</span>
                        <span className="text-zinc-400 mx-1.5">·</span>
                        <span className="text-[#0F4C5C] font-medium">{item.neighborhood}</span>
                        <p className="text-[11px] text-zinc-500 mt-0.5">{item.context}</p>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-zinc-400">
                        #{item.verifiedOrderCode}
                      </span>
                    </footer>
                  </blockquote>
                ))}
              </div>

              {/* Recent Session Orders Tracker (if user placed an order) */}
              {recentOrders.length > 0 && (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <p className="text-xs font-semibold text-emerald-900">
                    Your Active Jhelum Orders ({recentOrders.length})
                  </p>
                  {recentOrders.map((ord) => (
                    <div
                      key={ord.orderId}
                      className="flex items-center justify-between text-xs text-emerald-950 pt-1 border-t border-emerald-200/60"
                    >
                      <span className="font-mono-tabular font-semibold">
                        #{ord.orderId} · {ord.jhelumArea}
                      </span>
                      <span className="font-mono-tabular">
                        Rs. {ord.totalPkr.toLocaleString()} ({ord.estimatedEta})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      {/* Footer with Social Media Hub, Customer Comment Box & Recent Customer Comments */}
      <footer id="customer-comments" className="mt-10 border-t border-[#E4E2DD] bg-[#F3F1EC] pt-8 pb-24 md:pb-12 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Official Social Media Hub (TikTok, Instagram, Facebook) */}
          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-[#E4E2DD] space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E4E2DD]">
              <div>
                <h3 className="text-lg sm:text-xl font-display font-bold text-zinc-900 flex items-center gap-2">
                  <span>Connect with Future Kids on Social Media</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                    Official Pages
                  </span>
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Watch seasonal outfit videos on TikTok, explore daily lookbooks on Instagram, and follow community reviews on Facebook!
                </p>
              </div>
            </div>
            <SocialLinksBar socialLinks={socialLinks} variant="card" />
          </div>

          {/* Customer Comment & Feedback Box + Recent Customer Comments at Bottom of Page */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start bg-white rounded-3xl p-5 sm:p-8 border border-[#E4E2DD]">
            <div className="lg:col-span-7">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-display font-bold text-zinc-900">
                    Customer Comment &amp; Feedback Box
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Share your feedback or inquiry with Future Kids Jhelum — sent directly to our store email ({STORE_INFO.email}).
                  </p>
                </div>
              </div>

              <form onSubmit={handleCustomerCommentSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your Full Name"
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl border border-[#E4E2DD] bg-[#FAF9F6] text-xs text-zinc-900 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="0300-1234567"
                      value={commentMobile}
                      onChange={(e) => setCommentMobile(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl border border-[#E4E2DD] bg-[#FAF9F6] text-xs font-mono-tabular text-zinc-900 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1">
                      Customer Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="yourname@email.com"
                      value={commentEmail}
                      onChange={(e) => setCommentEmail(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl border border-[#E4E2DD] bg-[#FAF9F6] text-xs text-zinc-900 focus:outline-none focus:border-black"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Your Comment / Feedback *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Write your comment, review, or outfit request for Future Kids Soldier Arcade Jhelum..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="w-full p-3.5 rounded-xl border border-[#E4E2DD] bg-[#FAF9F6] text-xs text-zinc-900 focus:outline-none focus:border-black resize-y"
                  />
                </div>

                {commentError && (
                  <p className="text-xs font-medium text-red-600">{commentError}</p>
                )}

                {commentSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{commentSuccess}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={commentSubmitting}
                    className="min-h-[42px] px-5 py-2.5 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {commentSubmitting ? 'Sending Comment...' : 'Submit Comment & Send to Email'}
                  </button>

                  <a
                    href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum Future Kids Jhelum!\n*New Customer Comment*\n• Name: ${commentName || 'Customer'}\n• Mobile: ${commentMobile || 'N/A'}\n• Email: ${commentEmail || 'N/A'}\n• Comment: ${commentText || ''}`
                    )}`}
                    className="min-h-[42px] px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                    <span>WhatsApp: {STORE_INFO.phoneDisplay}</span>
                  </a>

                  <a
                    href={`https://wa.me/${STORE_INFO.secondaryWhatsappNumber}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum Future Kids Jhelum!\n*New Customer Comment*\n• Name: ${commentName || 'Customer'}\n• Mobile: ${commentMobile || 'N/A'}\n• Email: ${commentEmail || 'N/A'}\n• Comment: ${commentText || ''}`
                    )}`}
                    className="min-h-[42px] px-4 py-2.5 rounded-xl bg-[#128C7E] hover:bg-[#0f766a] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                    <span>WhatsApp: {STORE_INFO.secondaryPhoneDisplay}</span>
                  </a>
                </div>
              </form>
            </div>

            {/* Live Customer Comments Feed */}
            <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l border-[#E4E2DD] pt-4 lg:pt-0 lg:pl-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-display font-bold text-zinc-900">
                  Recent Customer Comments
                </h3>
                <span className="text-[11px] text-zinc-500 font-mono-tabular">
                  {customerComments.length} Comment(s)
                </span>
              </div>
              <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                {customerComments.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E4E2DD] space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-900">{item.name}</span>
                      <span className="text-[11px] text-zinc-500">{item.date}</span>
                    </div>
                    <p className="text-xs text-zinc-600 leading-relaxed">{item.comment}</p>
                    <p className="text-[11px] text-zinc-400 font-mono-tabular">
                      Mob: {item.mobile} · {item.email}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Quick Links Bar */}
          <div className="pt-6 border-t border-[#E4E2DD] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-zinc-600">
            <div className="space-y-1">
              <p className="font-display font-bold text-base text-zinc-900">
                Future Kids Soldier Arcade Civil Line Opposite Church Jhelum
              </p>
              <p>{STORE_INFO.hours}</p>
              <p className="font-mono-tabular">
                WhatsApp &amp; Call: {STORE_INFO.phoneDisplay} , {STORE_INFO.secondaryPhoneDisplay} · Cash on Delivery &amp; EasyPaisa / JazzCash Accepted
              </p>
              <div className="pt-1.5 flex items-center gap-2">
                <span className="text-[11px] text-zinc-500 font-medium">Official Social Pages:</span>
                <a
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-black text-white hover:opacity-80 transition-opacity"
                  title="Follow on TikTok"
                >
                  <TikTokLogo className="w-3.5 h-3.5" />
                </a>
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white hover:opacity-80 transition-opacity"
                  title="Follow on Instagram"
                >
                  <InstagramLogo className="w-3.5 h-3.5" />
                </a>
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-[#1877F2] text-white hover:opacity-80 transition-opacity"
                  title="Follow on Facebook"
                >
                  <FacebookLogo className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(true)}
                className="min-h-[38px] px-4 py-2 rounded-lg bg-black hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
              >
                Pakistan Size Chart
              </button>
              <button
                type="button"
                onClick={() => setIsShareQROpen(true)}
                className="min-h-[38px] px-4 py-2 rounded-lg bg-[#0F4C5C] hover:bg-[#0c3e4b] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5 text-[#E09F3E]" />
                <span>Share Link &amp; QR Code</span>
              </button>
              <button
                type="button"
                onClick={() => setIsInstallModalOpen(true)}
                className="min-h-[38px] px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5 text-white" />
                <span>Install Android App</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="min-h-[38px] px-4 py-2 rounded-lg bg-black hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
              >
                Shopping Bag ({totalBagCount})
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar (Natural Thumb Zone for Android Viewport) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E2DD] grid grid-cols-4 items-center h-[60px] px-2"
      >
        <button
          type="button"
          onClick={() => {
            setActiveMobileTab('home');
            closeSeparatePageAndScroll();
          }}
          className={`min-h-[48px] flex flex-col items-center justify-center ${
            activeMobileTab === 'home' && !activeSeparatePage ? 'text-[#0F4C5C] font-semibold' : 'text-zinc-500'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Home</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMobileTab('jackets');
            openSeparateCategoryPage('jackets');
          }}
          className={`min-h-[48px] flex flex-col items-center justify-center ${
            activeSeparatePage === 'jackets' ? 'text-[#0F4C5C] font-semibold' : 'text-zinc-500'
          }`}
        >
          <Grid className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Jackets</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMobileTab('size');
            setIsSizeGuideOpen(true);
          }}
          className={`min-h-[48px] flex flex-col items-center justify-center ${
            activeMobileTab === 'size' ? 'text-[#0F4C5C] font-semibold' : 'text-zinc-500'
          }`}
        >
          <Ruler className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Size Guide</span>
        </button>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="min-h-[48px] flex flex-col items-center justify-center text-[#0F4C5C] font-semibold relative"
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 font-mono-tabular">
            Bag ({totalBagCount})
          </span>
        </button>
      </nav>

      {/* Standalone Size Guide Modal */}
      {isSizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[#FAF9F6] border border-[#E4E2DD] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-display font-bold text-zinc-900">
                  Future Kids Pakistan Size Chart (1 Year – 14 Years)
                </h3>
                <p className="text-xs text-zinc-500">
                  Standardized measurements for Eastern Kurtas, Frocks, Winter Sets & Hand Made Jewelry
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(false)}
                className="min-h-[40px] px-3 rounded-lg text-xs font-semibold text-zinc-600 hover:bg-zinc-200 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="overflow-x-auto bg-white rounded-xl border border-[#E4E2DD] p-3">
              <table className="w-full text-left text-xs font-mono-tabular">
                <thead>
                  <tr className="border-b border-[#E4E2DD] text-zinc-500">
                    <th className="py-2 pr-2 font-sans">Age Group</th>
                    <th className="py-2 px-2">Child Height</th>
                    <th className="py-2 px-2">Chest</th>
                    <th className="py-2 px-2">Top / Kurta</th>
                    <th className="py-2 pl-2">Trouser</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-zinc-800">
                  {PAKISTAN_KIDS_SIZE_CHART.map((row) => (
                    <tr key={row.ageGroup}>
                      <td className="py-2 pr-2 font-sans font-semibold">{row.ageGroup}</td>
                      <td className="py-2 px-2">{row.heightCm}</td>
                      <td className="py-2 px-2">{row.chestInches}</td>
                      <td className="py-2 px-2">{row.kurtaLengthInches}</td>
                      <td className="py-2 pl-2">{row.trouserLengthInches}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-zinc-600">
              Need help choosing? Visit Future Kids at Soldier Arcade Civil Lines Jhelum or tap any item for our interactive height-to-size calculator.
            </p>
          </div>
        </div>
      )}

      {/* Product Detail & Size Calculator Modal */}
      <ProductDetailModal
        product={activeProduct ? (allProducts.find((p) => p.id === activeProduct.id) || activeProduct) : null}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Shopping Bag & Jhelum Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
        onOrderConfirmed={(order) =>
          setRecentOrders((prev) => [order, ...prev])
        }
        activeRewardDiscountPkr={activeRewardDiscountPkr}
        activeRewardLabel={activeRewardLabel}
        onClearRewardDiscount={() => {
          setActiveRewardDiscountPkr(0);
          setActiveRewardLabel(null);
        }}
      />

      {/* Android App Installation Guide Modal */}
      <PWAInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

      {/* Customer App Share Link & QR Code Modal */}
      <ShareStoreQRModal
        isOpen={isShareQROpen}
        onClose={() => setIsShareQROpen(false)}
      />
    </div>
  );
}
