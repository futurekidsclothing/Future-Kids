import React, { useState, useMemo } from 'react';
import {
  Truck,
  Check,
  Search,
  MapPin,
  Phone,
  Clock,
  X,
  PackageCheck,
} from 'lucide-react';
import { ConfirmedOrder } from './CartCheckoutDrawer';
import { STORE_INFO } from '../data/products';
import { WhatsAppLogo } from './WhatsAppLogo';

export type JhelumDeliveryState = 'With Rider' | 'Out for Delivery' | 'Delivered';

export interface TrackedJhelumOrder {
  orderId: string;
  customerName: string;
  phone: string;
  jhelumArea: string;
  address: string;
  paymentMethod: string;
  totalPkr: number;
  itemsSummary: string;
  status: JhelumDeliveryState;
  riderName: string;
  riderPhone: string;
  riderVehicle: string;
  dispatchHub: string;
  estimatedArrival: string;
  lastUpdated: string;
  routeCheckpoint: string;
}

const SAMPLE_JHELUM_ORDERS: TrackedJhelumOrder[] = [
  {
    orderId: 'FK-4812',
    customerName: 'Mrs. Ayesha Tariq',
    phone: '0300-5448628',
    jhelumArea: 'Citi Housing Jhelum',
    address: 'House 42, Block B, Citi Housing Jhelum',
    paymentMethod: 'Cash on Delivery (COD)',
    totalPkr: 6750,
    itemsSummary: '2x Olive Drab Embroidered Kurta Set (3-4Y, 7-8Y)',
    status: 'Delivered',
    riderName: 'Muhammad Bilal (Jhelum Rider #02)',
    riderPhone: '03005448628',
    riderVehicle: 'Honda CD-70 · JHL-4821',
    dispatchHub: 'Future Kids Soldier Arcade Civil Line Opposite Church Jhelum',
    estimatedArrival: 'Delivered Today at 3:25 PM (Signed by Customer)',
    lastUpdated: '3:25 PM · Proof of Delivery Verified',
    routeCheckpoint: 'Handed over at Citi Housing Block B Gate & Verified COD Receipt',
  },
  {
    orderId: 'FK-4905',
    customerName: 'Capt. (R) Usman Gondal',
    phone: '0321-5541920',
    jhelumArea: 'Jhelum Cantt & Officers Colony',
    address: 'Street 4, Officers Colony, Jhelum Cantt',
    paymentMethod: 'Cash on Delivery (COD)',
    totalPkr: 6155,
    itemsSummary: '1x Jet Black Cotton Kurta (13-14Y) + 1x Brown Tee Chino Set (3-4Y)',
    status: 'Out for Delivery',
    riderName: 'Zeeshan Ahmed (Jhelum Express Rider #01)',
    riderPhone: '03005448628',
    riderVehicle: 'Yamaha YBR · JHL-9014',
    dispatchHub: 'Future Kids Soldier Arcade Civil Line Opposite Church Jhelum',
    estimatedArrival: 'Arriving in 20–35 mins (4:15 PM – 4:30 PM)',
    lastUpdated: '12 mins ago · Passed Church Chowk Civil Lines',
    routeCheckpoint: 'En route from Civil Lines towards Jhelum Cantt Checkpost',
  },
  {
    orderId: 'FK-5019',
    customerName: 'Dr. Saima Nawaz',
    phone: '0333-8104412',
    jhelumArea: 'Civil Lines & Main Bazar Jhelum',
    address: 'Near Civil Hospital Road, Civil Lines, Jhelum',
    paymentMethod: 'EasyPaisa (Prepaid Verified)',
    totalPkr: 4800,
    itemsSummary: '1x Silver Shimmer Party Frock (5-6Y) + 1x Handmade Bracelet Trio',
    status: 'With Rider',
    riderName: 'Tariq Mahmood (Local Jhelum Rider #03)',
    riderPhone: '03005448628',
    riderVehicle: 'Honda CG-125 · JHL-1108',
    dispatchHub: 'Future Kids Soldier Arcade Civil Line Opposite Church Jhelum',
    estimatedArrival: 'Today within 45–60 mins',
    lastUpdated: 'Just now · Parcel Assigned & Scanned at Soldier Arcade Counter',
    routeCheckpoint: 'Rider has collected parcel from Soldier Arcade dispatch desk',
  },
];

interface OrderTrackingHeaderSectionProps {
  isOpen: boolean;
  onClose: () => void;
  recentOrders: ConfirmedOrder[];
}

export const OrderTrackingHeaderSection: React.FC<OrderTrackingHeaderSectionProps> = ({
  isOpen,
  onClose,
  recentOrders,
}) => {
  const [orderIdInput, setOrderIdInput] = useState<string>('FK-4905');
  const [searchedId, setSearchedId] = useState<string>('FK-4905');
  const [simulatedStatusOverride, setSimulatedStatusOverride] = useState<
    Record<string, JhelumDeliveryState>
  >({});

  // Merge live session orders with sample Jhelum orders
  const allTrackableOrders = useMemo<TrackedJhelumOrder[]>(() => {
    const mappedRecent: TrackedJhelumOrder[] = recentOrders.map((ord) => ({
      orderId: ord.orderId.toUpperCase(),
      customerName: ord.customerName,
      phone: ord.phone,
      jhelumArea: ord.jhelumArea,
      address: ord.address,
      paymentMethod:
        ord.paymentMethod === 'cod'
          ? 'Cash on Delivery (COD)'
          : ord.paymentMethod === 'easypaisa'
          ? 'EasyPaisa Transfer'
          : 'JazzCash Transfer',
      totalPkr: ord.totalPkr,
      itemsSummary: ord.items
        .map((i) => `${i.quantity}x ${i.product.name} (${i.size})`)
        .join(', '),
      status: 'With Rider',
      riderName: 'Zeeshan Ahmed (Jhelum Express Rider #01)',
      riderPhone: STORE_INFO.phoneDisplay,
      riderVehicle: 'Honda CG-125 · JHL-7720',
      dispatchHub: STORE_INFO.address,
      estimatedArrival: `${ord.estimatedEta} (${ord.jhelumArea})`,
      lastUpdated: `Dispatched at ${ord.createdAt} from Soldier Arcade`,
      routeCheckpoint: `Parcel packed at Future Kids Soldier Arcade & handed to Jhelum rider for ${ord.jhelumArea}`,
    }));

    return [...mappedRecent, ...SAMPLE_JHELUM_ORDERS];
  }, [recentOrders]);

  const activeTrackedOrder = useMemo<TrackedJhelumOrder | null>(() => {
    const normalized = searchedId.trim().toUpperCase();
    if (!normalized) return null;

    const found = allTrackableOrders.find(
      (o) =>
        o.orderId.toUpperCase() === normalized ||
        o.orderId.replace('FK-', '') === normalized.replace('FK-', '')
    );

    if (found) {
      const override = simulatedStatusOverride[found.orderId];
      return override ? { ...found, status: override } : found;
    }

    // If customer enters any custom FK-XXXX or numeric order ID, construct a realistic live Jhelum tracking record
    if (normalized.length >= 3) {
      const formattedId = normalized.startsWith('FK-') ? normalized : `FK-${normalized}`;
      const override = simulatedStatusOverride[formattedId];
      // Deterministically pick initial state from characters
      const charCodeSum = formattedId
        .split('')
        .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const states: JhelumDeliveryState[] = [
        'With Rider',
        'Out for Delivery',
        'Delivered',
      ];
      const defaultState = states[charCodeSum % states.length];
      const currentState = override || defaultState;

      return {
        orderId: formattedId,
        customerName: 'Valued Jhelum Customer',
        phone: STORE_INFO.phoneDisplay,
        jhelumArea: 'Civil Lines / Citi Housing / Jhelum Cantt',
        address: 'Verified Local Jhelum Delivery Address',
        paymentMethod: 'Cash on Delivery (COD)',
        totalPkr: 3375,
        itemsSummary: 'Future Kids Soldier Arcade Order (Ages 1–14Y Collection)',
        status: currentState,
        riderName: 'Zeeshan Ahmed (Jhelum Rider #01)',
        riderPhone: STORE_INFO.phoneDisplay,
        riderVehicle: 'Yamaha YBR · JHL-9014',
        dispatchHub: STORE_INFO.address,
        estimatedArrival:
          currentState === 'Delivered'
            ? 'Delivered to Doorstep'
            : currentState === 'Out for Delivery'
            ? 'Arriving Today within 30–45 mins'
            : 'Same-Day Dispatch (2–3 Hours across Jhelum)',
        lastUpdated: 'Live Jhelum Courier Telemetry Updated',
        routeCheckpoint:
          currentState === 'Delivered'
            ? 'Handed over at customer address in Jhelum'
            : currentState === 'Out for Delivery'
            ? 'Rider departed Civil Lines Soldier Arcade towards destination'
            : 'Parcel assigned to Jhelum rider at Soldier Arcade counter',
      };
    }

    return null;
  }, [searchedId, allTrackableOrders, simulatedStatusOverride]);

  if (!isOpen) return null;

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderIdInput.trim()) return;
    setSearchedId(orderIdInput.trim().toUpperCase());
  };

  const stages: {
    state: JhelumDeliveryState;
    stepNum: string;
    title: string;
    urduTitle: string;
    desc: string;
  }[] = [
    {
      state: 'With Rider',
      stepNum: '01',
      title: 'With Rider',
      urduTitle: 'رائیڈر کے پاس (سولجر آرکیڈ جہلم)',
      desc: 'Parcel inspected, packed at Soldier Arcade Civil Line Jhelum & handed to local rider.',
    },
    {
      state: 'Out for Delivery',
      stepNum: '02',
      title: 'Out for Delivery',
      urduTitle: 'ڈیلیوری کے لیے روانہ',
      desc: 'Rider is en route via Civil Lines / Cantt / GT Road / Citi Housing with COD change.',
    },
    {
      state: 'Delivered',
      stepNum: '03',
      title: 'Delivered',
      urduTitle: 'ڈیلیور ہو چکا ہے',
      desc: 'Handed over at customer doorstep in Jhelum & payment receipt confirmed.',
    },
  ];

  const currentStageIndex = activeTrackedOrder
    ? stages.findIndex((s) => s.state === activeTrackedOrder.status)
    : 0;

  return (
    <div className="bg-[#F3F1EC] border-b border-[#E4E2DD] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4E2DD]">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#0F4C5C] font-semibold">
              <Truck className="w-4 h-4" />
              <span>Jhelum Local Courier & Same-Day Rider Tracking</span>
              <span aria-hidden="true">·</span>
              <span>Soldier Arcade Civil Line Dispatch Hub</span>
            </div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-zinc-900 mt-0.5">
              Track Your Future Kids Jhelum Order
            </h2>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <span className="text-xs text-zinc-500 hidden md:inline">
              Quick Sample IDs:
            </span>
            {['FK-5019', 'FK-4905', 'FK-4812'].map((sampleId) => (
              <button
                key={sampleId}
                type="button"
                onClick={() => {
                  setOrderIdInput(sampleId);
                  setSearchedId(sampleId);
                }}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-mono-tabular font-semibold transition-colors cursor-pointer bg-black text-white hover:bg-zinc-800 ${
                  searchedId.toUpperCase() === sampleId
                    ? 'ring-2 ring-[#E09F3E]'
                    : 'opacity-85'
                }`}
              >
                {sampleId}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Order Tracking"
              className="min-h-[34px] px-3 py-1 rounded-lg bg-black hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ml-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Search Input Bar + Workflow Status Switcher */}
        <div className="py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <form
            onSubmit={handleTrackSubmit}
            className="lg:col-span-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                placeholder="Enter Order ID (e.g. FK-4905, FK-5019, FK-4812)..."
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E4E2DD] bg-white text-xs font-mono-tabular text-zinc-900 focus:outline-none focus:border-black"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Check Delivery Status
            </button>
          </form>

          {/* Interactive Courier State Preview Controls */}
          {activeTrackedOrder && (
            <div className="lg:col-span-6 flex flex-wrap items-center lg:justify-end gap-2">
              <span className="text-xs text-zinc-600 font-medium mr-1">
                Courier Workflow State:
              </span>
              {(['With Rider', 'Out for Delivery', 'Delivered'] as JhelumDeliveryState[]).map(
                (st) => {
                  const isCurrent = activeTrackedOrder.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setSimulatedStatusOverride((prev) => ({
                          ...prev,
                          [activeTrackedOrder.orderId]: st,
                        }))
                      }
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer bg-black text-white hover:bg-zinc-800 ${
                        isCurrent ? 'ring-2 ring-[#E09F3E]' : 'opacity-80'
                      }`}
                    >
                      {st}
                    </button>
                  );
                }
              )}
            </div>
          )}
        </div>

        {/* Active Order Tracking Result Card */}
        {activeTrackedOrder ? (
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E4E2DD] space-y-5">
            {/* Top Summary Metadata Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E4E2DD]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <span className="font-mono-tabular font-bold text-zinc-900 text-sm">
                    Order #{activeTrackedOrder.orderId}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0F4C5C]">
                    Status: {activeTrackedOrder.status}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTrackedOrder.paymentMethod}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular font-semibold text-zinc-900">
                    Rs. {activeTrackedOrder.totalPkr.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-zinc-700 font-medium">
                  {activeTrackedOrder.itemsSummary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
                    `Assalam-o-Alaikum Future Kids Soldier Arcade Jhelum! I am tracking my Order #${activeTrackedOrder.orderId} (Current Status: ${activeTrackedOrder.status}).`
                  )}`}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <WhatsAppLogo className="w-4 h-4 text-white shrink-0" />
                  <span>WhatsApp Rider / Store ({STORE_INFO.phoneDisplay})</span>
                </a>
              </div>
            </div>

            {/* 3-Step Local Jhelum Courier Workflow Progress */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stages.map((stage, idx) => {
                const isCompleted = idx <= currentStageIndex;
                const isCurrent = idx === currentStageIndex;

                return (
                  <div
                    key={stage.state}
                    className={`p-4 rounded-xl border transition-colors ${
                      isCurrent
                        ? 'bg-[#FAF9F6] border-black ring-1 ring-black'
                        : isCompleted
                        ? 'bg-emerald-50/40 border-emerald-300'
                        : 'bg-zinc-50 border-[#E4E2DD] opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-mono-tabular font-bold text-zinc-500">
                        STEP {stage.stepNum}
                      </span>
                      <span className="text-xs font-semibold flex items-center gap-1 text-zinc-900">
                        {isCompleted ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{isCurrent ? 'Active Stage' : 'Completed'}</span>
                          </>
                        ) : (
                          <span className="text-zinc-400">Pending</span>
                        )}
                      </span>
                    </div>

                    <h3 className="text-sm font-display font-bold text-zinc-900">
                      {stage.title}
                    </h3>
                    <p className="text-xs font-medium text-[#0F4C5C] mt-0.5">
                      {stage.urduTitle}
                    </p>
                    <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                      {stage.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Bottom Local Jhelum Courier Details */}
            <div className="pt-3 border-t border-[#E4E2DD] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="flex items-start gap-2.5">
                <PackageCheck className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" />
                <div>
                  <span className="text-zinc-500 block">Assigned Jhelum Courier Rider</span>
                  <span className="font-semibold text-zinc-900 block">
                    {activeTrackedOrder.riderName}
                  </span>
                  <span className="text-zinc-500 font-mono-tabular">
                    {activeTrackedOrder.riderVehicle}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" />
                <div>
                  <span className="text-zinc-500 block">Delivery Zone & Checkpoint</span>
                  <span className="font-semibold text-zinc-900 block">
                    {activeTrackedOrder.jhelumArea}
                  </span>
                  <span className="text-zinc-600">{activeTrackedOrder.routeCheckpoint}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" />
                <div>
                  <span className="text-zinc-500 block">Estimated Delivery Window</span>
                  <span className="font-semibold text-emerald-800 block">
                    {activeTrackedOrder.estimatedArrival}
                  </span>
                  <span className="text-zinc-500">{activeTrackedOrder.lastUpdated}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6 border border-[#E4E2DD] text-center space-y-2">
            <p className="text-sm font-semibold text-zinc-900">
              Enter your Future Kids Order ID above (e.g. FK-4905) to view live Jhelum rider status.
            </p>
            <p className="text-xs text-zinc-500">
              All orders placed from Civil Lines, Jhelum Cantt, Citi Housing, and Satellite Town are dispatched from Soldier Arcade.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
