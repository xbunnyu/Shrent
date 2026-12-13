import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UtensilsCrossed,
  CalendarCheck,
  Target,
  ShoppingBag,
  Plus,
  Minus,
  QrCode,
  Volume2,
  Mic,
  Accessibility,
  CheckCircle2,
  MapPin,
  Clock,
  Sparkles,
  Receipt,
  Users,
  Ticket,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TEMPLATES } from '../data/mockData';

export default function CustomerPortal() {
  const {
    shopConfig,
    menu,
    activities,
    orders,
    addOrder,
    bookings,
    addBooking,
    activityBookings,
    bookActivity,
    speak,
  } = useApp();

  const template = TEMPLATES.find((t) => t.id === shopConfig.templateId) || TEMPLATES[0];

  // Tabs: 'menu' | 'booking' | 'activities'
  const [activeTab, setActiveTab] = useState('menu');

  // Walk-in QR Table vs Booked Table
  const [visitMode, setVisitMode] = useState('walkin'); // 'walkin' | 'booked'
  const [tableNumber, setTableNumber] = useState('T-04');

  // Elderly / Accessibility Voice Mode
  const [elderlyMode, setElderlyMode] = useState(false);
  const [aiDialog, setAiDialog] = useState(
    'สวัสดีครับ ผมคือผู้ช่วย AI ของร้าน สามารถกดปุ่มด้านล่างเพื่อสั่งอาหารด้วยเสียง หรือให้ผมแนะนำเมนูอร่อยๆ ได้เลยครับ'
  );
  const [isListening, setIsListening] = useState(false);

  // Cart & Checkout
  const [cart, setCart] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [recentOrderId, setRecentOrderId] = useState(null);

  // Advance Booking Form
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    phone: '',
    guests: 4,
    date: 'วันนี้',
    time: '18:00',
    note: '',
  });
  const [myBookingId, setMyBookingId] = useState(null);

  // Activity Booking Form
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [activityPlayers, setActivityPlayers] = useState(2);

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    const created = addOrder({
      tableNumber,
      customerName: elderlyMode
        ? `ลูกค้าโต๊ะ ${tableNumber} (โหมดผู้สูงอายุ)`
        : `ลูกค้าโต๊ะ ${tableNumber} (${visitMode === 'walkin' ? 'Walk-in QR' : 'จองล่วงหน้า'})`,
      items: cart.map((c) => ({ name: c.name, qty: c.qty, price: c.price })),
      total: cartTotal,
    });
    setRecentOrderId(created.id);
    setCart([]);
    setShowCheckout(false);
    if (elderlyMode) {
      speak(
        `รับออเดอร์เรียบร้อยแล้วครับ คิวของคุณคือ ${created.queueNumber} โต๊ะ ${tableNumber} ยอดรวม ${created.total} บาท ชำระเงินกับพนักงานเมื่อทานเสร็จได้เลยครับ`
      );
    }
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    const created = addBooking({
      customerName: bookingForm.customerName || 'คุณลูกค้า',
      phone: bookingForm.phone || '089-000-1234',
      guests: Number(bookingForm.guests),
      date: bookingForm.date,
      time: bookingForm.time,
      note: bookingForm.note,
    });
    setMyBookingId(created.id);
    setVisitMode('booked');
    if (elderlyMode) {
      speak(
        `จองโต๊ะสำเร็จแล้วครับ เลขคิวการจองของคุณคือ ${created.queueCode} เมื่อถึงร้านกรุณาแจ้งเลขคิวนี้กับพนักงานเคาท์เตอร์ครับ`
      );
    }
  };

  const handleConfirmActivity = () => {
    if (!selectedActivity || !selectedSlot) return;
    bookActivity({
      activityId: selectedActivity.id,
      slotTime: selectedSlot,
      players: activityPlayers,
      tableNumber,
    });
    setSelectedActivity(null);
    setSelectedSlot('');
  };

  // Interactive AI Voice Assistant Commands for Elderly Mode
  const runVoiceCommand = (commandType) => {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      if (commandType === 'recommend') {
        const reply =
          'แนะนำเมนูทานง่ายไม่เผ็ดครับ มีข้าวผัดปูก้อนจัมโบ้ 185 บาท ข้าวนุ่มย่อยง่าย และผัดไทยกุ้งสดริมน้ำ 129 บาทครับ';
        setAiDialog(reply);
        speak(reply);
      } else if (commandType === 'order-padthai') {
        const dish = menu.find((m) => m.id === 'm1');
        if (dish) addToCart(dish);
        const reply =
          'เพิ่มผัดไทยกุ้งสดริมน้ำ 1 จาน ราคา 129 บาท ลงในตะกร้าของโต๊ะ ' +
          tableNumber +
          ' เรียบร้อยแล้วครับ';
        setAiDialog(reply);
        speak(reply);
      } else if (commandType === 'order-crab') {
        const dish = menu.find((m) => m.id === 'm3');
        if (dish) addToCart(dish);
        const reply =
          'เพิ่มข้าวผัดปูก้อนจัมโบ้ 1 จาน ราคา 185 บาท ลงในตะกร้าเรียบร้อยแล้วครับ';
        setAiDialog(reply);
        speak(reply);
      } else if (commandType === 'read-cart') {
        if (cart.length === 0) {
          const reply = 'ตอนนี้ยังไม่มีรายการอาหารในตะกร้าครับ คุณสามารถกดปุ่มสั่งเมนูด้านล่างได้เลยครับ';
          setAiDialog(reply);
          speak(reply);
        } else {
          const names = cart.map((c) => `${c.name} ${c.qty} ที่`).join(', ');
          const reply = `ในตะกร้าโต๊ะ ${tableNumber} มี ${names} ยอดรวมทั้งหมด ${cartTotal} บาทครับ`;
          setAiDialog(reply);
          speak(reply);
        }
      } else if (commandType === 'call-staff') {
        const reply = `แจ้งพนักงานให้เดินไปดูแลที่โต๊ะ ${tableNumber} เรียบร้อยแล้วครับ กรุณารอสักครู่ครับ`;
        setAiDialog(reply);
        speak(reply);
      }
    }, 450);
  };

  const recentOrder = orders.find((o) => o.id === recentOrderId);
  const myBooking = bookings.find((b) => b.id === myBookingId) || bookings[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Storefront Hero Header using Merchant's Selected Template */}
      <div
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${template.accent} p-6 text-white shadow-xl sm:p-8`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold backdrop-blur">
                <QrCode className="h-3.5 w-3.5" />
                {visitMode === 'walkin'
                  ? `Walk-in สแกน QR • โต๊ะ ${tableNumber}`
                  : myBooking?.assignedTable
                  ? `จองล่วงหน้า (${myBooking.queueCode}) • โต๊ะ ${myBooking.assignedTable}`
                  : `จองล่วงหน้า (${myBooking?.queueCode || 'รอคิว'}) • รอเคาท์เตอร์จัดโต๊ะ`}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 text-xs">
                <MapPin className="h-3 w-3" /> {shopConfig.address.slice(0, 32)}...
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-black sm:text-4xl">{shopConfig.shopName}</h1>
            <p className="mt-1 text-xs text-white/85 sm:text-sm">
              เทมเพลต: {template.name} • เลขโต๊ะจะแสดงตลอดทั้งหน้าสั่งอาหารและหน้าเช็คเอาท์
            </p>
          </div>

          {/* Right Controls: Table Simulator + Elderly Mode Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-2xl bg-black/20 p-1.5 text-xs backdrop-blur">
              <span className="px-2 font-bold text-white/90">จำลองโต๊ะ QR:</span>
              {['T-01', 'T-04', 'T-08'].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setVisitMode('walkin');
                    setTableNumber(t);
                  }}
                  className={`rounded-xl px-2.5 py-1 font-extrabold transition ${
                    tableNumber === t && visitMode === 'walkin'
                      ? 'bg-white text-slate-900 shadow'
                      : 'text-white/80 hover:bg-white/15'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                const next = !elderlyMode;
                setElderlyMode(next);
                if (next) {
                  speak(
                    'เปิดโหมดผู้สูงอายุแล้วครับ เมนูอาหารจะขยายใหญ่พิเศษ พร้อมผู้ช่วยเสียงเอไอโต้ตอบครับ'
                  );
                }
              }}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold shadow-lg transition ${
                elderlyMode
                  ? 'bg-amber-300 text-slate-950 ring-4 ring-amber-200/60'
                  : 'bg-white text-slate-900 hover:bg-amber-50'
              }`}
            >
              <Accessibility className="h-5 w-5" />
              {elderlyMode ? 'โหมดผู้สูงอายุ: เปิดอยู่' : 'โหมดผู้สูงอายุ & เสียง AI'}
            </button>
          </div>
        </div>

        {/* Customer Mode Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: 'menu', label: 'สั่งอาหาร (มีเลขโต๊ะ)', icon: UtensilsCrossed },
            { id: 'booking', label: 'จองโต๊ะล่วงหน้า & คิว', icon: CalendarCheck },
            { id: 'activities', label: 'จองกิจกรรมในร้าน (ยิงธนู/ขี่ม้า/ยิงปืน)', icon: Target },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 font-bold transition ${
                  elderlyMode ? 'text-base' : 'text-sm'
                } ${
                  active
                    ? 'bg-white text-slate-900 shadow-md'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ELDERLY INTERACTIVE AI VOICE ASSISTANT BAR */}
      <AnimatePresence>
        {elderlyMode && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-6 rounded-3xl border-4 border-amber-400 bg-amber-50 p-6 shadow-lg"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <button
                  onClick={() => runVoiceCommand('recommend')}
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-white shadow-xl transition ${
                    isListening
                      ? 'animate-pulse bg-rose-600 ring-8 ring-rose-200'
                      : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  <Mic className="h-8 w-8" />
                </button>
                <div>
                  <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-amber-800">
                    <Sparkles className="h-4 w-4" /> ผู้ช่วยเสียง AI สำหรับผู้สูงอายุ (โต้ตอบได้)
                  </div>
                  <p className="mt-1 text-xl font-bold leading-snug text-slate-900">
                    "{aiDialog}"
                  </p>
                </div>
              </div>
              <button
                onClick={() => speak(aiDialog)}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-base font-bold text-white hover:bg-slate-800"
              >
                <Volume2 className="h-5 w-5" /> ฟังซ้ำอีกครั้ง
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {[
                { id: 'recommend', label: '🗣️ "แนะนำเมนูไม่เผ็ด"' },
                { id: 'order-padthai', label: '🗣️ "สั่งผัดไทยกุ้งสด 1 จาน"' },
                { id: 'order-crab', label: '🗣️ "สั่งข้าวผัดปู 1 จาน"' },
                { id: 'read-cart', label: '🗣️ "อ่านรายการในตะกร้า"' },
                { id: 'call-staff', label: '🗣️ "เรียกพนักงานมาที่โต๊ะ"' },
              ].map((cmd) => (
                <button
                  key={cmd.id}
                  onClick={() => runVoiceCommand(cmd.id)}
                  className="rounded-2xl border-2 border-amber-300 bg-white px-4 py-2.5 text-base font-extrabold text-slate-900 shadow-xs transition hover:border-amber-500 hover:bg-amber-100"
                >
                  {cmd.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TAB 1: MENU & ORDERING */}
      {activeTab === 'menu' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Menu Grid */}
          <div className="space-y-4 lg:col-span-8">
            {/* Persistent Table Indicator on Ordering Page */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/80 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="rounded-xl bg-indigo-600 px-3 py-1 text-sm font-black text-white">
                  โต๊ะ {tableNumber}
                </span>
                <span className={`font-bold text-indigo-950 ${elderlyMode ? 'text-lg' : 'text-sm'}`}>
                  กำลังสั่งอาหารให้โต๊ะ {tableNumber}
                </span>
              </div>
              {recentOrder && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1 text-xs font-bold text-emerald-700 shadow-xs">
                  <CheckCircle2 className="h-4 w-4" />
                  ออเดอร์ล่าสุด: คิว {recentOrder.queueNumber} (
                  {recentOrder.status === 'ready'
                    ? 'พร้อมรับแล้ว!'
                    : recentOrder.status === 'preparing'
                    ? 'กำลังทำ'
                    : 'ส่งเข้าครัวแล้ว'}
                  ) •{' '}
                  {recentOrder.paymentStatus === 'paid' ? 'ชำระเงินแล้ว' : 'รอชำระที่ร้าน'}
                </span>
              )}
            </div>

            {/* Menu Cards (Normal vs Extra Large Elderly Cards) */}
            <div
              className={`grid gap-5 ${
                elderlyMode ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
              }`}
            >
              {menu.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                return (
                  <div
                    key={item.id}
                    className={`overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:shadow-md ${
                      elderlyMode ? 'border-2 border-slate-300' : 'border-slate-200'
                    }`}
                  >
                    <div className={`relative overflow-hidden ${elderlyMode ? 'h-56' : 'h-40'}`}>
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                      {item.popular && (
                        <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-slate-950 shadow">
                          ขายดี
                        </span>
                      )}
                      <button
                        onClick={() =>
                          speak(
                            `${item.name} ราคา ${item.price} บาท ${
                              elderlyMode ? item.elderlyNote : item.desc
                            }`
                          )
                        }
                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-md hover:bg-amber-300"
                        title="ฟังเสียงอ่านเมนูนี้"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>

                    <div className={elderlyMode ? 'p-5' : 'p-4'}>
                      <h3
                        className={`font-extrabold text-slate-900 ${
                          elderlyMode ? 'text-2xl leading-tight' : 'text-base'
                        }`}
                      >
                        {item.name}
                      </h3>
                      <p
                        className={`mt-1 text-slate-600 ${
                          elderlyMode ? 'text-base font-medium text-emerald-800' : 'line-clamp-2 text-xs'
                        }`}
                      >
                        {elderlyMode ? `✓ ${item.elderlyNote}` : item.desc}
                      </p>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span
                          className={`font-black text-indigo-700 ${
                            elderlyMode ? 'text-3xl' : 'text-lg'
                          }`}
                        >
                          ฿{item.price}
                        </span>

                        {inCart ? (
                          <div className="flex items-center gap-2 rounded-2xl bg-indigo-50 p-1">
                            <button
                              onClick={() => updateQty(item.id, -1)}
                              className={`flex items-center justify-center rounded-xl bg-white font-bold text-indigo-700 shadow-xs ${
                                elderlyMode ? 'h-11 w-11' : 'h-8 w-8'
                              }`}
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span
                              className={`min-w-[24px] text-center font-black text-slate-900 ${
                                elderlyMode ? 'text-xl' : 'text-sm'
                              }`}
                            >
                              {inCart.qty}
                            </span>
                            <button
                              onClick={() => updateQty(item.id, 1)}
                              className={`flex items-center justify-center rounded-xl bg-indigo-600 font-bold text-white shadow-xs ${
                                elderlyMode ? 'h-11 w-11' : 'h-8 w-8'
                              }`}
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item)}
                            className={`inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 font-extrabold text-white shadow-sm transition hover:bg-indigo-700 ${
                              elderlyMode ? 'px-5 py-3 text-lg' : 'px-3.5 py-2 text-xs'
                            }`}
                          >
                            <Plus className="h-4 w-4" />
                            {elderlyMode ? 'สั่งจานนี้' : 'ใส่ตะกร้า'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Cart & Checkout Panel (Shows Table Number Explicitly) */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-md">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-indigo-600" />
                  <h3 className={`font-extrabold text-slate-900 ${elderlyMode ? 'text-xl' : 'text-base'}`}>
                    ตะกร้าอาหาร ({cartCount})
                  </h3>
                </div>
                <span className="rounded-xl bg-indigo-100 px-3 py-1 text-xs font-black text-indigo-800">
                  โต๊ะ {tableNumber}
                </span>
              </div>

              {cart.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  ยังไม่มีรายการในตะกร้า เลือกเมนูด้านซ้ายเพื่อเริ่มสั่งอาหาร
                </div>
              ) : (
                <>
                  <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 p-3"
                      >
                        <div className="min-w-0">
                          <div className={`truncate font-bold text-slate-900 ${elderlyMode ? 'text-base' : 'text-sm'}`}>
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            ฿{item.price} × {item.qty}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900">
                            ฿{(item.price * item.qty).toLocaleString()}
                          </span>
                          <button
                            onClick={() => updateQty(item.id, -1)}
                            className="rounded-lg bg-white p-1 text-slate-500 hover:text-rose-600"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                            className="rounded-lg bg-white p-1 text-slate-500 hover:text-indigo-600"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-semibold text-slate-600">ยอดรวมทั้งหมด</span>
                      <span className="text-2xl font-black text-indigo-700">
                        ฿{cartTotal.toLocaleString()}
                      </span>
                    </div>
                    <button
                      onClick={() => setShowCheckout(true)}
                      className={`mt-4 w-full rounded-2xl bg-indigo-600 font-extrabold text-white shadow-md transition hover:bg-indigo-700 ${
                        elderlyMode ? 'py-4 text-xl' : 'py-3 text-sm'
                      }`}
                    >
                      ไปหน้าเช็คเอาท์ (โต๊ะ {tableNumber})
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ADVANCE BOOKING WITH SPECIAL NOTES & QUEUE CODE */}
      {activeTab === 'booking' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleBookingSubmit}
            className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7"
          >
            <h2 className="text-xl font-extrabold text-slate-900">จองโต๊ะล่วงหน้า</h2>
            <p className="text-xs text-slate-500">
              หลังจองสำเร็จจะได้รับ "เลขคิวการจอง" เมื่อถึงร้านกรุณาแจ้งพนักงานเคาท์เตอร์เพื่อจัดเลขโต๊ะให้ตามหมายเหตุ
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">ชื่อผู้จอง</label>
                <input
                  required
                  type="text"
                  placeholder="เช่น คุณสมหญิง"
                  value={bookingForm.customerName}
                  onChange={(e) =>
                    setBookingForm((p) => ({ ...p, customerName: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">เบอร์โทรศัพท์</label>
                <input
                  required
                  type="text"
                  placeholder="08x-xxx-xxxx"
                  value={bookingForm.phone}
                  onChange={(e) => setBookingForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">จำนวนท่าน</label>
                <select
                  value={bookingForm.guests}
                  onChange={(e) => setBookingForm((p) => ({ ...p, guests: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} ท่าน
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">เวลาที่คาดว่าจะมาถึง</label>
                <input
                  type="time"
                  value={bookingForm.time}
                  onChange={(e) => setBookingForm((p) => ({ ...p, time: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                หมายเหตุเพิ่มเติมถึงทางร้าน (เช่น โซนที่นั่ง / ผู้สูงอายุ)
              </label>
              <textarea
                rows={3}
                placeholder="เช่น อยากได้โต๊ะริมน้ำ, ขอเก้าอี้เด็ก, มีผู้สูงอายุขอทางเดินสะดวก"
                value={bookingForm.note}
                onChange={(e) => setBookingForm((p) => ({ ...p, note: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {['อยากได้โต๊ะริมน้ำ', 'มีผู้สูงอายุ ขอทางเดินสะดวก', 'ใกล้โซนยิงธนู'].map((chip) => (
                  <button
                    type="button"
                    key={chip}
                    onClick={() =>
                      setBookingForm((p) => ({
                        ...p,
                        note: p.note ? `${p.note}, ${chip}` : chip,
                      }))
                    }
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-indigo-100 hover:text-indigo-800"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700"
            >
              ยืนยันการจองล่วงหน้า & รับเลขคิว
            </button>
          </form>

          {/* Booking Queue Ticket */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-6 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                บัตรคิวการจองล่าสุดของคุณ
              </div>
              {myBooking ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-2xl bg-emerald-600 p-5 text-center text-white shadow-lg">
                    <div className="text-xs opacity-90">เลขคิวการจอง (แจ้งพนักงานเมื่อถึงร้าน)</div>
                    <div className="mt-1 text-5xl font-black tracking-widest">
                      {myBooking.queueCode}
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">ชื่อผู้จอง</span>
                      <span className="font-bold text-slate-900">{myBooking.customerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">จำนวน / เวลา</span>
                      <span className="font-bold text-slate-900">
                        {myBooking.guests} ท่าน • {myBooking.time} น.
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">สถานะโต๊ะ (จากเคาท์เตอร์)</span>
                      <span className="font-extrabold text-indigo-700">
                        {myBooking.assignedTable
                          ? `จัดโต๊ะแล้ว: ${myBooking.assignedTable}`
                          : 'รอแจ้งพนักงานเมื่อถึงร้าน'}
                      </span>
                    </div>
                    {myBooking.note && (
                      <div className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-900">
                        หมายเหตุ: {myBooking.note}
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: IN-STORE ACTIVITY BOOKING (Archery, Horse Riding, Shooting) */}
      {activeTab === 'activities' && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-emerald-950">
              <Target className="h-5 w-5 text-emerald-600" />
              ระบบจองกิจกรรมในร้าน (Time-Slot Booking)
            </h2>
            <p className="mt-1 text-xs text-emerald-800">
              ออกแบบระบบจองรอบเวลาสำหรับกิจกรรมเสริมในร้าน เช่น ยิงธนู ขี่ม้า ยิงปืน — เลือกรอบว่าง จำนวนผู้เล่น และรวมบิลเข้ากับโต๊ะ {tableNumber} ได้ทันที
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {activities.map((act) => (
              <div
                key={act.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative h-44">
                  <img src={act.image} alt={act.name} className="h-full w-full object-cover" />
                  <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                    ฿{act.price} / ท่าน
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-extrabold text-slate-900">{act.name}</h3>
                  <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {act.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> สูงสุด {act.maxPerSlot} คน/รอบ
                    </span>
                  </div>
                  <p className="mt-2.5 flex-1 text-xs leading-relaxed text-slate-600">{act.desc}</p>
                  <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-700">
                    ✓ {act.instructor}
                  </div>
                  <button
                    onClick={() => {
                      setSelectedActivity(act);
                      setSelectedSlot(act.slots[0]?.time || '');
                      setActivityPlayers(2);
                    }}
                    className="mt-4 w-full rounded-2xl bg-slate-900 py-2.5 text-xs font-extrabold text-white transition hover:bg-indigo-600"
                  >
                    เลือกรอบเวลา & จองกิจกรรม
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Issued Activity Passes */}
          {activityBookings.length > 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <Ticket className="h-5 w-5 text-indigo-600" />
                บัตรจองกิจกรรมของคุณ (Activity Pass)
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {activityBookings.map((ab) => (
                  <div
                    key={ab.id}
                    className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-indigo-600 px-2.5 py-0.5 text-xs font-black text-white">
                        {ab.code}
                      </span>
                      <span className="text-xs font-bold text-indigo-800">
                        รอบ {ab.slotTime} น.
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-bold text-slate-900">{ab.activityName}</div>
                    <div className="mt-1 text-xs text-slate-600">
                      {ab.players} ท่าน • โต๊ะ {ab.tableNumber} • ยอด ฿{ab.total.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* CHECKOUT MODAL (Displays Table Number Prominently + Shop-Handled Payment Notice) */}
      <AnimatePresence>
        {showCheckout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="rounded-xl bg-indigo-600 px-3 py-1 text-xs font-black text-white">
                    เช็คเอาท์สำหรับ โต๊ะ {tableNumber}
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                    ยืนยันรายการสั่งอาหาร
                  </h3>
                </div>
                <button
                  onClick={() => setShowCheckout(false)}
                  className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="my-4 space-y-2">
                {cart.map((c) => (
                  <div key={c.id} className="flex justify-between text-sm">
                    <span className="text-slate-700">
                      {c.name} × {c.qty}
                    </span>
                    <span className="font-bold text-slate-900">
                      ฿{(c.price * c.qty).toLocaleString()}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-black text-indigo-700">
                  <span>ยอดรวมสุทธิ (โต๊ะ {tableNumber})</span>
                  <span>฿{cartTotal.toLocaleString()}</span>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                <div className="flex items-center gap-1.5 font-bold">
                  <Receipt className="h-4 w-4" /> การชำระเงินจัดการโดยทางร้าน
                </div>
                <p className="mt-1">
                  หลังส่งออเดอร์แล้ว สามารถชำระเงินกับ{' '}
                  <strong>
                    {shopConfig.paymentCollector === 'waiter' ? 'พนักงานเสิร์ฟ' : 'เคาท์เตอร์'}
                  </strong>{' '}
                  แล้วเจ้าหน้าที่จะกดอัปเดตสถานะการชำระเงินให้ในระบบทันที
                </p>
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => setShowCheckout(false)}
                  className="flex-1 rounded-2xl border border-slate-200 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  กลับไปแก้ไข
                </button>
                <button
                  onClick={handlePlaceOrder}
                  className="flex-1 rounded-2xl bg-indigo-600 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700"
                >
                  ยืนยันส่งออเดอร์เข้าครัว
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ACTIVITY BOOKING MODAL */}
      <AnimatePresence>
        {selectedActivity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900">{selectedActivity.name}</h3>
                <button
                  onClick={() => setSelectedActivity(null)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4">
                <label className="text-xs font-bold text-slate-700">เลือกรอบเวลาที่ว่าง</label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {selectedActivity.slots.map((s) => (
                    <button
                      key={s.time}
                      disabled={s.remaining === 0}
                      onClick={() => setSelectedSlot(s.time)}
                      className={`rounded-xl border-2 p-2.5 text-left transition ${
                        selectedSlot === s.time
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-slate-200 hover:border-slate-300'
                      } disabled:opacity-40`}
                    >
                      <div className="text-sm font-extrabold text-slate-900">{s.time} น.</div>
                      <div className="text-[11px] text-emerald-700">ว่าง {s.remaining} ที่</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                <span className="text-sm font-bold text-slate-700">จำนวนผู้เล่น</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActivityPlayers((p) => Math.max(1, p - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-xs"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-base font-black">{activityPlayers}</span>
                  <button
                    onClick={() => setActivityPlayers((p) => Math.min(6, p + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-base font-black text-indigo-700">
                <span>รวมค่ากิจกรรม (ผูกโต๊ะ {tableNumber})</span>
                <span>฿{(selectedActivity.price * activityPlayers).toLocaleString()}</span>
              </div>

              <button
                onClick={handleConfirmActivity}
                className="mt-5 w-full rounded-2xl bg-indigo-600 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700"
              >
                ยืนยันจองรอบกิจกรรม
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
