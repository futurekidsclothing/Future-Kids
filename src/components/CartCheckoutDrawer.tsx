import React, { useState } from 'react';
import {
  X,
  Trash2,
  Truck,
  Store,
  CheckCircle2,
  MapPin,
  Phone,
  MessageCircle,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';
import { Product, JHELUM_AREAS, STORE_INFO } from '../data/products';
import { WhatsAppLogo } from './WhatsAppLogo';

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface ConfirmedOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  jhelumArea: string;
  address: string;
  fulfillmentMethod: 'delivery' | 'pickup';
  paymentMethod: 'cod' | 'easypaisa' | 'jazzcash';
  items: CartItem[];
  subtotalPkr: number;
  discountPkr?: number;
  deliveryFeePkr: number;
  totalPkr: number;
  pointsEarned?: number;
  estimatedEta: string;
}

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onOrderConfirmed: (order: ConfirmedOrder) => void;
  activeRewardDiscountPkr?: number;
  activeRewardLabel?: string | null;
  onClearRewardDiscount?: () => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderConfirmed,
  activeRewardDiscountPkr = 0,
  activeRewardLabel = null,
  onClearRewardDiscount,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [fulfillmentMethod, setFulfillmentMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'easypaisa' | 'jazzcash'>('cod');
  const [selectedAreaName, setSelectedAreaName] = useState<string>(JHELUM_AREAS[0].name);
  const [customerName, setCustomerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [lastOrder, setLastOrder] = useState<ConfirmedOrder | null>(null);

  if (!isOpen) return null;

  const subtotalPkr = items.reduce((sum, item) => sum + item.product.pricePkr * item.quantity, 0);
  const selectedArea = JHELUM_AREAS.find((a) => a.name === selectedAreaName) || JHELUM_AREAS[0];

  const appliedDiscountPkr = items.length === 0 ? 0 : Math.min(activeRewardDiscountPkr, subtotalPkr);
  const discountedSubtotalPkr = Math.max(0, subtotalPkr - appliedDiscountPkr);

  const isFreeDelivery =
    fulfillmentMethod === 'pickup' || subtotalPkr >= STORE_INFO.freeDeliveryThreshold;
  const deliveryFeePkr = items.length === 0 ? 0 : isFreeDelivery ? 0 : selectedArea.feePkr;
  const totalPkr = discountedSubtotalPkr + deliveryFeePkr;
  const pointsEarned = Math.floor(discountedSubtotalPkr / 100) * 10;
  const amountRemainingForFree = Math.max(0, STORE_INFO.freeDeliveryThreshold - subtotalPkr);

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Please enter parent / receiver full name.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      setFormError('Please enter a valid Pakistani mobile number (e.g., 0300-1234567).');
      return;
    }
    if (fulfillmentMethod === 'delivery' && !address.trim()) {
      setFormError('Please enter your house/street address in Jhelum.');
      return;
    }

    setFormError('');
    const orderNum = `FK-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: ConfirmedOrder = {
      orderId: orderNum,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      jhelumArea: fulfillmentMethod === 'pickup' ? 'Soldier Arcade Store Pickup (Civil Lines)' : selectedArea.name,
      address: fulfillmentMethod === 'pickup' ? STORE_INFO.address : address.trim(),
      fulfillmentMethod,
      paymentMethod,
      items: [...items],
      subtotalPkr,
      discountPkr: appliedDiscountPkr,
      deliveryFeePkr,
      totalPkr,
      pointsEarned,
      estimatedEta:
        fulfillmentMethod === 'pickup' ? 'Ready for Pickup in 45 Minutes' : selectedArea.deliveryTime,
    };

    setLastOrder(newOrder);
    onOrderConfirmed(newOrder);
    if (appliedDiscountPkr > 0 && onClearRewardDiscount) {
      onClearRewardDiscount();
    }
    onClearCart();
    setStep('confirmed');
  };

  const handleSendOrderToWhatsApp = (
    order: ConfirmedOrder,
    waNumber: string = STORE_INFO.whatsappNumber
  ) => {
    const itemLines = order.items
      .map(
        (i) =>
          `• ${i.quantity}x ${i.product.name} (${i.size}, ${i.color}) - Rs. ${(
            i.product.pricePkr * i.quantity
          ).toLocaleString()}`
      )
      .join('\n');

    const text = encodeURIComponent(
      `Assalam-o-Alaikum Future Kids Jhelum!\nNew Order *#${order.orderId}*\n\n*Customer:* ${order.customerName}\n*Phone:* ${order.phone}\n*Area:* ${order.jhelumArea}\n*Address:* ${order.address}\n*Payment:* ${order.paymentMethod.toUpperCase()}\n\n*Items:*\n${itemLines}\n\n*Total Payable:* Rs. ${order.totalPkr.toLocaleString()}`
    );
    window.location.href = `https://wa.me/${waNumber}?text=${text}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF9F6] h-full shadow-2xl border-l border-[#E4E2DD] flex flex-col justify-between overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drawer Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E4E2DD] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-display font-semibold text-zinc-900">
              {step === 'bag' && 'Your Shopping Bag'}
              {step === 'checkout' && 'Jhelum Express Checkout'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
            <p className="text-xs text-zinc-500">
              Future Kids · Jhelum, Punjab
            </p>
          </div>
          <button
            onClick={() => {
              if (step === 'confirmed') setStep('bag');
              onClose();
            }}
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-zinc-500 hover:text-zinc-900 rounded-lg cursor-pointer"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="px-6 py-2.5 bg-[#0F4C5C]/8 border-b border-[#E4E2DD] text-xs text-zinc-800 flex items-center justify-between">
            {amountRemainingForFree === 0 ? (
              <span className="font-medium text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                Unlocked FREE Same-Day Delivery in Jhelum!
              </span>
            ) : (
              <span>
                Add <strong className="font-mono-tabular">Rs. {amountRemainingForFree.toLocaleString()}</strong> more for{' '}
                <strong>FREE Jhelum Delivery</strong>
              </span>
            )}
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' && lastOrder ? (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-950">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-emerald-800">
                      Order #{lastOrder.orderId} Confirmed
                    </p>
                    <h3 className="text-lg font-display font-semibold">
                      Shukriya, {lastOrder.customerName}!
                    </h3>
                  </div>
                </div>
                <p className="mt-2 text-xs text-emerald-900 leading-relaxed">
                  Our Jhelum store team at Soldier Arcade Civil Line Opposite Church Jhelum is preparing your package. Estimated dispatch:{' '}
                  <strong>{lastOrder.estimatedEta}</strong>.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#E4E2DD] space-y-2.5 text-xs">
                <div className="flex justify-between py-1 border-b border-zinc-100">
                  <span className="text-zinc-500">Order Reference</span>
                  <span className="font-mono-tabular font-semibold text-zinc-900">#{lastOrder.orderId}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-100">
                  <span className="text-zinc-500">Area / Fulfillment</span>
                  <span className="font-medium text-zinc-800 text-right">{lastOrder.jhelumArea}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-100">
                  <span className="text-zinc-500">Mobile Verification</span>
                  <span className="font-mono-tabular text-zinc-800">{lastOrder.phone}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-100">
                  <span className="text-zinc-500">Payment Mode</span>
                  <span className="uppercase font-semibold text-[#0F4C5C]">{lastOrder.paymentMethod}</span>
                </div>
                {lastOrder.discountPkr && lastOrder.discountPkr > 0 ? (
                  <div className="flex justify-between py-1 border-b border-zinc-100 text-emerald-700 font-medium">
                    <span>Future Kids Rewards Discount</span>
                    <span className="font-mono-tabular">− Rs. {lastOrder.discountPkr.toLocaleString()}</span>
                  </div>
                ) : null}
                {lastOrder.pointsEarned ? (
                  <div className="flex justify-between py-1 border-b border-zinc-100 text-[#0F4C5C] font-medium">
                    <span>Rewards Points Earned</span>
                    <span className="font-mono-tabular">+{lastOrder.pointsEarned} pts</span>
                  </div>
                ) : null}
                <div className="flex justify-between pt-1 text-sm font-semibold text-zinc-900">
                  <span>Total Payable</span>
                  <span className="font-mono-tabular">Rs. {lastOrder.totalPkr.toLocaleString()}</span>
                </div>
              </div>

              {(lastOrder.paymentMethod === 'easypaisa' || lastOrder.paymentMethod === 'jazzcash') && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                  <p className="font-semibold">Mobile Wallet Transfer Details:</p>
                  <p className="font-mono-tabular">Account: {STORE_INFO.easypaisaNumber}</p>
                  <p className="text-amber-800">
                    Share your payment screenshot on WhatsApp with Order #{lastOrder.orderId} for priority dispatch.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleSendOrderToWhatsApp(lastOrder, STORE_INFO.whatsappNumber)}
                  className="w-full min-h-[48px] rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                  <span>Send Receipt · WhatsApp ({STORE_INFO.phoneDisplay})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSendOrderToWhatsApp(lastOrder, STORE_INFO.secondaryWhatsappNumber)}
                  className="w-full min-h-[44px] rounded-xl bg-[#128C7E] hover:bg-[#0f766a] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                  <span>Send Receipt · WhatsApp 2 ({STORE_INFO.secondaryPhoneDisplay})</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
                className="w-full min-h-[44px] rounded-xl border border-[#E4E2DD] bg-white text-zinc-800 font-semibold text-xs hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-zinc-200/70 text-zinc-500 flex items-center justify-center mb-3">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-zinc-900">Your shopping bag is empty</h3>
              <p className="text-xs text-zinc-500 max-w-xs mt-1">
                Explore our Blessed Friday 30% OFF Boys &amp; Girls outfits and Hand Made Jewelry available for same-day Jhelum delivery.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F4C5C] text-white text-xs font-semibold hover:bg-[#0b3844] transition-colors cursor-pointer"
              >
                Browse Kids Collection
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-4">
              {items.map((item, idx) => (
                <div
                  key={`${item.product.id}-${item.size}-${item.color}`}
                  className="p-3.5 rounded-xl bg-white border border-[#E4E2DD] flex gap-3.5 items-center"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-16 h-16 rounded-lg object-contain bg-[#F4F2ED] p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-zinc-900 truncate">
                      {item.product.name}
                    </h4>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Size: <span className="font-mono-tabular font-medium text-zinc-700">{item.size}</span> · {item.color}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-sm font-bold text-zinc-900 font-mono-tabular">
                        Rs. {(item.product.pricePkr * item.quantity).toLocaleString()}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(idx, -1)}
                          className="w-7 h-7 rounded-md border border-zinc-200 flex items-center justify-center text-xs font-bold hover:bg-zinc-100 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-xs font-mono-tabular font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(idx, 1)}
                          className="w-7 h-7 rounded-md border border-zinc-200 flex items-center justify-center text-xs font-bold hover:bg-zinc-100 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(idx)}
                          className="ml-1 w-7 h-7 rounded-md text-zinc-400 hover:text-red-600 flex items-center justify-center cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="jhelum-checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              {/* Fulfillment Mode */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-2">
                  1. Select Fulfillment in Jhelum
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('delivery')}
                    className={`min-h-[48px] p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      fulfillmentMethod === 'delivery'
                        ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white'
                        : 'border-[#E4E2DD] bg-white text-zinc-700'
                    }`}
                  >
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>Home Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('pickup')}
                    className={`min-h-[48px] p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      fulfillmentMethod === 'pickup'
                        ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white'
                        : 'border-[#E4E2DD] bg-white text-zinc-700'
                    }`}
                  >
                    <Store className="w-4 h-4 shrink-0" />
                    <span>Store Pickup (Free)</span>
                  </button>
                </div>
              </div>

              {/* Customer Details */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Parent / Receiver Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Muhammad Bilal / Mrs. Fatima"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E4E2DD] bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#0F4C5C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Active Mobile / WhatsApp Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                    <input
                      type="tel"
                      required
                      placeholder="0300-1234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#E4E2DD] bg-white text-sm font-mono-tabular text-zinc-900 focus:outline-none focus:border-[#0F4C5C]"
                    />
                  </div>
                </div>

                {fulfillmentMethod === 'delivery' ? (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Jhelum Area / Sector *
                      </label>
                      <select
                        value={selectedAreaName}
                        onChange={(e) => setSelectedAreaName(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-[#E4E2DD] bg-white text-xs font-medium text-zinc-900 focus:outline-none focus:border-[#0F4C5C]"
                      >
                        {JHELUM_AREAS.map((area) => (
                          <option key={area.name} value={area.name}>
                            {area.name} — {area.deliveryTime}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        House #, Street & Landmark in Jhelum *
                      </label>
                      <textarea
                        rows={2}
                        required
                        placeholder="e.g., House #42, Street 4, Block B, Citi Housing Jhelum"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full p-3 rounded-xl border border-[#E4E2DD] bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#0F4C5C]"
                      />
                    </div>
                  </>
                ) : (
                  <div className="p-3.5 rounded-xl bg-white border border-[#E4E2DD] text-xs text-zinc-700 space-y-1">
                    <div className="font-semibold text-zinc-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#0F4C5C]" />
                      <span>Future Kids — Jhelum Branch</span>
                    </div>
                    <p>{STORE_INFO.address}</p>
                    <p className="text-emerald-800 font-medium">Ready for pickup in 45 mins · Pay at counter</p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Gift Wrap or Rider Note (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Include Aqeeqa gift card / Call before arrival"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-[#E4E2DD] bg-white text-xs text-zinc-900 focus:outline-none focus:border-[#0F4C5C]"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-2">
                  2. Payment Method (Pakistan)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cod', label: 'Cash on Delivery' },
                    { id: 'easypaisa', label: 'EasyPaisa' },
                    { id: 'jazzcash', label: 'JazzCash' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id as 'cod' | 'easypaisa' | 'jazzcash')}
                      className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'border-[#0F4C5C] bg-[#0F4C5C]/10 text-[#0F4C5C]'
                          : 'border-[#E4E2DD] bg-white text-zinc-700'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
                  {formError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Bottom Sticky Summary & Primary Action */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="p-6 bg-white border-t border-[#E4E2DD] space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="font-mono-tabular">Rs. {subtotalPkr.toLocaleString()}</span>
              </div>
              {appliedDiscountPkr > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>{activeRewardLabel || 'Future Kids Repeat Customer Reward'}</span>
                  <span className="font-mono-tabular">− Rs. {appliedDiscountPkr.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600">
                <span>Jhelum Delivery Fee</span>
                <span className="font-mono-tabular">
                  {deliveryFeePkr === 0 ? 'FREE' : `Rs. ${deliveryFeePkr.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-[#0F4C5C] font-medium pt-0.5">
                <span>Future Kids Rewards Earned on Order</span>
                <span className="font-mono-tabular">+{pointsEarned} pts</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-zinc-900 pt-1.5 border-t border-zinc-100">
                <span>Total Payable</span>
                <span className="font-mono-tabular">Rs. {totalPkr.toLocaleString()}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full min-h-[48px] rounded-xl bg-black hover:bg-zinc-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Proceed to Jhelum Checkout</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="min-h-[48px] px-4 rounded-xl bg-black hover:bg-zinc-800 text-xs font-semibold text-white cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="jhelum-checkout-form"
                  className="flex-1 min-h-[48px] rounded-xl bg-black hover:bg-zinc-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Confirm Order · Rs. {totalPkr.toLocaleString()}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
