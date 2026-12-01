import React, { useState, useEffect, useCallback } from 'react';
import { Bell, BellRing, Sparkles, X, Check, ShoppingBag, ArrowRight } from 'lucide-react';
import { Product } from '../data/products';
import { futureKidsAppIconImg } from '../data/embeddedImages';

const SEEN_PRODUCT_IDS_KEY = 'fk_jhelum_seen_product_ids_v1';
const LAST_TOP_IMAGE_KEY = 'fk_jhelum_last_top_image_v1';
const NOTIF_ENABLED_KEY = 'fk_jhelum_notif_enabled_v1';

interface NewArrivalNotificationSystemProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string, color: string, qty: number) => void;
  onScrollToNewArrivals: () => void;
}

export const NewArrivalNotificationSystem: React.FC<NewArrivalNotificationSystemProps> = ({
  products,
  onSelectProduct,
  onQuickAdd,
  onScrollToNewArrivals,
}) => {
  const latestProduct = products[0];
  const [unseenProducts, setUnseenProducts] = useState<Product[]>([]);
  const [showPopupBanner, setShowPopupBanner] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [pushPermission, setPushPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  );
  const [alertsEnabled, setAlertsEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(NOTIF_ENABLED_KEY) !== 'false';
    } catch {
      return true;
    }
  });
  const [testAlertSentToast, setTestAlertSentToast] = useState<string | null>(null);

  // Sync WhatsApp / Facebook style App Icon Badge (Web App Badging API + Dynamic Favicon Badge + Title Counter)
  const syncAppIconBadge = useCallback((count: number) => {
    if (typeof window === 'undefined') return;

    // 1. Official Web App Badging API (Android / iOS / Desktop installed PWA launcher icon badge like WhatsApp/Facebook)
    const nav = navigator as Navigator & {
      setAppBadge?: (contents?: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };

    try {
      if (count > 0 && typeof nav.setAppBadge === 'function') {
        nav.setAppBadge(count).catch(() => {});
      } else if (count === 0 && typeof nav.clearAppBadge === 'function') {
        nav.clearAppBadge().catch(() => {});
      }
    } catch {
      // Ignore on unsupported browsers
    }

    // 2. Document Title Counter like WhatsApp Web / Facebook "(2) Future Kids — Jhelum Kids Clothing Store"
    const baseTitle = 'Future Kids — Jhelum Kids Clothing Store';
    document.title = count > 0 ? `(${count}) ${baseTitle}` : baseTitle;

    // 3. Dynamic Favicon Badge with red circle + white count (like WhatsApp / Facebook app badge)
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Draw rounded app icon background
        ctx.drawImage(img, 0, 0, 64, 64);

        if (count > 0) {
          const badgeText = count > 99 ? '99+' : String(count);
          const radius = 16;
          const centerX = 64 - radius - 2;
          const centerY = radius + 2;

          // White outer ring
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius + 2, 0, 2 * Math.PI);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();

          // Facebook/WhatsApp style notification red circle (#E41E3F)
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
          ctx.fillStyle = '#E41E3F';
          ctx.fill();

          // Unread count number
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 19px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(badgeText, centerX, centerY + 1);
        }

        const dataUrl = canvas.toDataURL('image/png');
        const iconLinks = document.querySelectorAll<HTMLLinkElement>("link[rel*='icon']");
        iconLinks.forEach((link) => {
          link.href = dataUrl;
        });
      };
      img.src = futureKidsAppIconImg;
    } catch {
      // Ignore canvas errors
    }
  }, []);

  const triggerDevicePushNotification = useCallback((product: Product, customTitle?: string, badgeCount = 1) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const title = customTitle || `Future Kids Jhelum (${badgeCount} New) — New Picture Added!`;
    const options: NotificationOptions = {
      body: `${product.name} — Now available at Rs. ${product.pricePkr.toLocaleString()} (Sizes 1–14Y)`,
      icon: futureKidsAppIconImg,
      badge: futureKidsAppIconImg,
      tag: `fk-new-arrival-${product.id}`,
    };

    try {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((registration) => {
            registration.showNotification(title, options);
          })
          .catch(() => {
            new Notification(title, options);
          });
      } else {
        new Notification(title, options);
      }
    } catch {
      // Fallback handled by in-app notification banner
    }
  }, []);

  // Detect any newly added product or updated picture automatically
  useEffect(() => {
    if (!products.length) return;

    try {
      const rawSeen = localStorage.getItem(SEEN_PRODUCT_IDS_KEY);
      const lastTopImage = localStorage.getItem(LAST_TOP_IMAGE_KEY);

      if (!rawSeen) {
        // First visit or fresh update: highlight the top 2 newest arrivals so the customer sees the app badge immediately
        const initialNew = products.slice(0, 2);
        setUnseenProducts(initialNew);
        setShowPopupBanner(true);
        syncAppIconBadge(initialNew.length);
        if (alertsEnabled && Notification.permission === 'granted' && initialNew[0]) {
          triggerDevicePushNotification(initialNew[0], undefined, initialNew.length);
        }
        return;
      }

      const seenIds: string[] = JSON.parse(rawSeen);
      const newlyAdded = products.filter((p) => !seenIds.includes(p.id));
      const topImageChanged = lastTopImage && products[0]?.image !== lastTopImage;

      if (newlyAdded.length > 0) {
        setUnseenProducts(newlyAdded);
        setShowPopupBanner(true);
        syncAppIconBadge(newlyAdded.length);
        if (alertsEnabled && Notification.permission === 'granted') {
          triggerDevicePushNotification(newlyAdded[0], undefined, newlyAdded.length);
        }
      } else if (topImageChanged && products[0]) {
        setUnseenProducts([products[0]]);
        setShowPopupBanner(true);
        syncAppIconBadge(1);
        if (alertsEnabled && Notification.permission === 'granted') {
          triggerDevicePushNotification(
            products[0],
            'Future Kids Jhelum — New Arrival Picture Updated!',
            1
          );
        }
      } else {
        syncAppIconBadge(0);
      }
    } catch {
      setUnseenProducts(products.slice(0, 1));
      setShowPopupBanner(true);
      syncAppIconBadge(1);
    }
  }, [products, alertsEnabled, triggerDevicePushNotification, syncAppIconBadge]);

  // Keep App Icon Badge synchronized whenever unseenProducts count changes
  useEffect(() => {
    syncAppIconBadge(unseenProducts.length);
  }, [unseenProducts.length, syncAppIconBadge]);

  const markAllAsSeen = () => {
    try {
      const allIds = products.map((p) => p.id);
      localStorage.setItem(SEEN_PRODUCT_IDS_KEY, JSON.stringify(allIds));
      if (products[0]) {
        localStorage.setItem(LAST_TOP_IMAGE_KEY, products[0].image);
      }
    } catch {
      // Ignore storage errors
    }
    setUnseenProducts([]);
    setShowPopupBanner(false);
    syncAppIconBadge(0);
  };

  const handleEnableDeviceNotifications = async () => {
    setAlertsEnabled(true);
    try {
      localStorage.setItem(NOTIF_ENABLED_KEY, 'true');
    } catch {
      // ignore
    }

    const simulatedNew = products.slice(0, 2);
    setUnseenProducts(simulatedNew);
    syncAppIconBadge(simulatedNew.length);

    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setPushPermission(perm);
        if (perm === 'granted' && latestProduct) {
          triggerDevicePushNotification(
            latestProduct,
            'Future Kids App Badge & Alerts Active! Latest Arrival:',
            simulatedNew.length
          );
          setTestAlertSentToast('App Icon Badge & Push Notifications Activated (like WhatsApp/Facebook)!');
          setTimeout(() => setTestAlertSentToast(null), 3500);
          return;
        }
      } catch {
        // Fallback to in-app notification preview
      }
    }

    // Always trigger visual in-app notification & badge preview so customer/owner sees it immediately
    if (latestProduct) {
      setShowPopupBanner(true);
      setTestAlertSentToast('App Icon Notification Badge Activated!');
      setTimeout(() => setTestAlertSentToast(null), 3500);
    }
  };

  const handleSendInstantAlertPreview = () => {
    if (!latestProduct) return;
    const previewUnseen = products.slice(0, Math.max(1, unseenProducts.length || 2));
    setUnseenProducts(previewUnseen);
    syncAppIconBadge(previewUnseen.length);
    setShowPopupBanner(true);
    setIsDrawerOpen(false);
    if (pushPermission === 'granted') {
      triggerDevicePushNotification(
        latestProduct,
        'Future Kids Jhelum — New Picture Alert!',
        previewUnseen.length
      );
    }
  };

  const featuredAlertProduct = unseenProducts[0] || latestProduct;
  const unreadCount = unseenProducts.length;

  return (
    <>
      {/* Header App Icon + Notification Badge Button (WhatsApp / Facebook style red counter badge on corner) */}
      <button
        type="button"
        onClick={() => setIsDrawerOpen(true)}
        className="relative min-h-[40px] px-3 py-1.5 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer border border-zinc-800"
        title="App Icon Badge & New Arrival Notifications"
      >
        {/* App Icon with WhatsApp / Facebook style Red Numeric Badge on Top-Right Corner */}
        <div className="relative w-7 h-7 shrink-0">
          <img
            src={futureKidsAppIconImg}
            alt="Future Kids App"
            className="w-7 h-7 rounded-lg object-cover border border-[#E09F3E]/60"
          />
          {unreadCount > 0 ? (
            <span className="absolute -top-2 -right-2 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E41E3F] text-white text-[11px] font-extrabold flex items-center justify-center leading-none border-2 border-white shadow-md animate-bounce">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          ) : (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#25D366] border border-white" />
          )}
        </div>

        <div className="flex items-center gap-1">
          {unreadCount > 0 ? (
            <BellRing className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
          ) : (
            <Bell className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
          )}
          <span className="hidden sm:inline">App Alerts</span>
        </div>
      </button>

      {/* Confirmation Toast */}
      {testAlertSentToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-emerald-900 text-white px-4 py-2.5 text-xs font-semibold shadow-xl border border-emerald-500">
          <Check className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{testAlertSentToast}</span>
        </div>
      )}

      {/* Automatic Customer App Push Notification Popup Banner whenever a New Picture is Added */}
      {showPopupBanner && featuredAlertProduct && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-2xl bg-zinc-950 text-white border-2 border-[#E09F3E] shadow-2xl p-3.5 animate-in fade-in slide-in-from-bottom-5 duration-300">
            <div className="flex items-start justify-between gap-2 pb-2 mb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="relative w-7 h-7 shrink-0">
                  <img
                    src={futureKidsAppIconImg}
                    alt="Future Kids App Badge"
                    className="w-7 h-7 rounded-lg object-cover border border-[#E09F3E]"
                  />
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E41E3F] text-white text-[10px] font-extrabold flex items-center justify-center leading-none border-2 border-white shadow">
                    {unreadCount > 0 ? unreadCount : 1}
                  </span>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#E09F3E]">
                  New App Badge Alert · Future Kids
                </span>
              </div>
              <button
                type="button"
                onClick={markAllAsSeen}
                aria-label="Dismiss notification"
                className="text-zinc-400 hover:text-white p-0.5 rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

          <div className="flex items-center gap-3">
            <div
              onClick={() => {
                onSelectProduct(featuredAlertProduct);
                markAllAsSeen();
              }}
              className="w-16 h-20 rounded-xl overflow-hidden bg-white border border-white/20 shrink-0 cursor-pointer"
            >
              <img
                src={featuredAlertProduct.image}
                alt={featuredAlertProduct.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-0.5"
              />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white line-clamp-2 leading-snug">
                {featuredAlertProduct.name}
              </p>
              <p className="text-sm font-extrabold text-[#E09F3E] font-mono-tabular mt-1">
                Rs. {featuredAlertProduct.pricePkr.toLocaleString()}
              </p>
              <p className="text-[11px] text-zinc-300 mt-0.5">
                Sizes 1–14Y · Soldier Arcade Jhelum
              </p>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSelectProduct(featuredAlertProduct);
                markAllAsSeen();
              }}
              className="flex-1 min-h-[36px] px-3 py-1.5 rounded-xl bg-[#E09F3E] hover:bg-amber-400 text-black text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <span>View New Picture</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                const defaultSize =
                  featuredAlertProduct.ageSizes[1] || featuredAlertProduct.ageSizes[0];
                const defaultColor = featuredAlertProduct.colors[0]?.name || 'Standard';
                onQuickAdd(featuredAlertProduct, defaultSize, defaultColor, 1);
                markAllAsSeen();
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      )}

      {/* Notification Center Modal / Drawer */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setIsDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#FAF9F6] border border-[#E4E2DD] p-5 sm:p-6 shadow-2xl max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E2DD]">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 shrink-0">
                  <img
                    src={futureKidsAppIconImg}
                    alt="Future Kids App Icon"
                    className="w-12 h-12 rounded-2xl bg-black object-cover border border-zinc-800 shadow-md"
                  />
                  <span className="absolute -top-2 -right-2 min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#E41E3F] text-white text-xs font-extrabold flex items-center justify-center leading-none border-2 border-white shadow-md">
                    {unreadCount > 0 ? unreadCount : 2}
                  </span>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-display font-bold text-zinc-900">
                    App Icon Badge & Picture Notifications
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Customers receive red app icon badge alerts like WhatsApp & Facebook whenever a new outfit is added
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Push Notification Subscription Box */}
            <div className="mt-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-emerald-950 space-y-0.5">
                <p className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>
                    {pushPermission === 'granted'
                      ? 'Customer App Push Alerts: Active'
                      : 'Get Instant New Picture Alerts on Your Phone'}
                  </span>
                </p>
                <p className="text-emerald-800">
                  Whenever Future Kids updates a new arrival picture, your app will show an instant notification banner with photo & price.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleEnableDeviceNotifications}
                  className="min-h-[38px] px-3.5 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  {pushPermission === 'granted' ? 'Test Push Alert' : 'Turn On Alerts'}
                </button>
                <button
                  type="button"
                  onClick={handleSendInstantAlertPreview}
                  className="min-h-[38px] px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Preview Popup
                </button>
              </div>
            </div>

            {/* Recent Picture Updates List */}
            <div className="mt-4 flex-1 overflow-y-auto space-y-2.5 pr-1">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 pb-1">
                <span>Latest New Arrival Picture Updates ({products.slice(0, 5).length})</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsSeen}
                    className="text-[#0F4C5C] hover:underline cursor-pointer"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              {products.slice(0, 5).map((item, idx) => {
                const isUnseen = unseenProducts.some((u) => u.id === item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      onSelectProduct(item);
                      markAllAsSeen();
                      setIsDrawerOpen(false);
                    }}
                    className={`p-3 rounded-2xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                      isUnseen || idx === 0
                        ? 'bg-amber-50/70 border-[#E09F3E]'
                        : 'bg-white border-[#E4E2DD] hover:border-zinc-400'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-16 rounded-xl object-contain bg-white border border-[#E4E2DD] p-0.5 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-black text-[#E09F3E] text-[10px] font-bold uppercase">
                          {idx === 0 ? 'Newest Picture' : 'New Arrival'}
                        </span>
                        {isUnseen && (
                          <span className="w-2 h-2 rounded-full bg-rose-600" />
                        )}
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-zinc-900 truncate mt-1">
                        {item.name}
                      </h4>
                      <p className="text-xs font-mono-tabular font-bold text-[#0F4C5C] mt-0.5">
                        Rs. {item.pricePkr.toLocaleString()} · Sizes 1–14Y
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-[#E4E2DD] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false);
                  onScrollToNewArrivals();
                }}
                className="flex-1 min-h-[42px] rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer"
              >
                Go to New Arrivals Picture Slide
              </button>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="min-h-[42px] px-4 rounded-xl border border-[#E4E2DD] bg-white text-zinc-700 text-xs font-semibold hover:bg-zinc-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
