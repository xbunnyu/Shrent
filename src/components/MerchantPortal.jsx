import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Layout,
  Users,
  MonitorPlay,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Monitor,
  Smartphone,
  Volume2,
  User,
  Sparkles,
  QrCode,
  Receipt,
  CalendarClock,
  ChefHat,
  CreditCard,
  ExternalLink,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  TEMPLATES,
  STAFF_ROLES,
  SOLO_EXTRA_FUNCTIONS,
  QUEUE_DISPLAY_LAYOUTS,
} from '../data/mockData';

const STEPS = [
  { num: 1, title: 'ข้อมูลร้าน & ปักหมุด', icon: MapPin },
  { num: 2, title: 'เลือกเทมเพลต', icon: Layout },
  { num: 3, title: 'ตำแหน่ง & โครงสร้างทีม', icon: Users },
  { num: 4, title: 'จอคิวหน้าร้าน', icon: MonitorPlay },
  { num: 5, title: 'สรุป & เปิดใช้งาน', icon: CheckCircle2 },
];

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 320, damping: 24 },
  },
};

export default function MerchantPortal() {
  const {
    shopConfig,
    setShopConfig,
    setActivePortal,
    speak,
    orders,
    updateOrderStatus,
    markOrderPaid,
    bookings,
    assignTableToBooking,
  } = useApp();

  const [subTab, setSubTab] = useState('onboarding'); // 'onboarding' | 'operations'
  const [step, setStep] = useState(1);
  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop' | 'phone'
  const [tableInputMap, setTableInputMap] = useState({});

  const selectedTemplate = TEMPLATES.find((t) => t.id === shopConfig.templateId) || TEMPLATES[0];

  const toggleRole = (roleId) => {
    setShopConfig((prev) => {
      const exists = prev.selectedRoles.includes(roleId);
      const nextRoles = exists
        ? prev.selectedRoles.filter((r) => r !== roleId)
        : [...prev.selectedRoles, roleId];
      return { ...prev, isSolo: false, selectedRoles: nextRoles };
    });
  };

  const toggleSoloMode = () => {
    setShopConfig((prev) => ({
      ...prev,
      isSolo: !prev.isSolo,
    }));
  };

  const toggleSoloFunction = (fnId) => {
    setShopConfig((prev) => {
      const exists = prev.soloFunctions.includes(fnId);
      const nextFns = exists
        ? prev.soloFunctions.filter((f) => f !== fnId)
        : [...prev.soloFunctions, fnId];
      return { ...prev, soloFunctions: nextFns };
    });
  };

  const handleMapClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    const lat = (13.7 + (100 - y) * 0.004).toFixed(4);
    const lng = (100.4 + x * 0.003).toFixed(4);
    setShopConfig((prev) => ({
      ...prev,
      mapPin: { lat: Number(lat), lng: Number(lng), x, y },
    }));
  };

  const readCurrentStep = () => {
    const stepTexts = {
      1: `ขั้นตอนที่ 1 จาก 5 ข้อมูลร้านค้าและปักหมุดกูเกิลแมพ ชื่อร้านปัจจุบันคือ ${shopConfig.shopName} คุณสามารถคลิกบนแผนที่เพื่อปักหมุดพิกัดร้านได้ครับ`,
      2: `ขั้นตอนที่ 2 จาก 5 เลือกเทมเพลตหน้าร้าน มีหลายเลย์เอาต์ให้เลือก พร้อมสลับดูตัวอย่างทั้งหน้าจอคอมพิวเตอร์และมือถือครับ`,
      3: `ขั้นตอนที่ 3 จาก 5 กำหนดตำแหน่งในร้าน หากมีหลายคนให้เลือกตำแหน่งและกำหนดผู้รับเงินกับผู้รับออเดอร์ หากทำร้านคนเดียวให้เลือกโหมดทำร้านคนเดียวเพื่อเลือกฟังก์ชันเสริมครับ`,
      4: `ขั้นตอนที่ 4 จาก 5 จอแสดงผลอัปเดตสถานะออเดอร์ให้ลูกค้าดู อินสไปร์ชาตรามือ สามารถเปิดเพิ่มแพ็กเกจและเลือกเลย์เอาต์จอคิวที่ต้องการได้ครับ`,
      5: `ขั้นตอนที่ 5 จาก 5 สรุปแพ็กเกจและการตั้งค่าร้านค้า พร้อมเปิดใช้งานหน้าร้านและระบบจัดการทันทีครับ`,
    };
    speak(stepTexts[step]);
  };

  const totalMonthly =
    shopConfig.basePrice + (shopConfig.enableQueueDisplay ? shopConfig.queueAddonPrice : 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Sub-navigation between Onboarding Wizard and Live Operations */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab('onboarding')}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              subTab === 'onboarding'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            1. ตั้งค่าเปิดร้าน (5 ขั้นตอน)
          </button>
          <button
            onClick={() => setSubTab('operations')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              subTab === 'operations'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            2. แดชบอร์ดจัดการร้าน (เคาท์เตอร์ / ครัว / คิว)
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs text-slate-900">
              {orders.filter((o) => o.status !== 'completed').length}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={readCurrentStep}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            <Volume2 className="h-4 w-4" />
            AI อ่านหน้านี้ให้ฟัง
          </button>
          <button
            onClick={() => setActivePortal('customer')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            ดูหน้าร้านฝั่งลูกค้า <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {subTab === 'onboarding' ? (
        <div className="space-y-6">
          {/* Stepper Header */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  ขั้นตอนที่ {step} จาก {STEPS.length}
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {STEPS[step - 1].title}
                </h2>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">ค่าเช่าแพ็กเกจโดยประมาณ</div>
                <div className="text-lg font-extrabold text-indigo-700">
                  ฿{totalMonthly.toLocaleString()}{' '}
                  <span className="text-xs font-normal text-slate-500">/ เดือน</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {STEPS.map((s) => {
                const Icon = s.icon;
                const active = step === s.num;
                const completed = step > s.num;
                return (
                  <button
                    key={s.num}
                    onClick={() => setStep(s.num)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition sm:flex-row sm:text-left ${
                      active
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-800 shadow-sm'
                        : completed
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                        : 'border-slate-200 bg-slate-50/60 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : completed
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {completed ? <Check className="h-4 w-4" /> : s.num}
                    </div>
                    <div className="hidden min-w-0 sm:block">
                      <div className="truncate text-xs font-bold">{s.title}</div>
                    </div>
                    <Icon className="h-3.5 w-3.5 sm:hidden" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              {/* STEP 1: Shop Info + Google Map Pin */}
              {step === 1 && (
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-5">
                    <h3 className="text-lg font-bold text-slate-900">ข้อมูลพื้นฐานของร้าน</h3>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">ชื่อร้านค้า</label>
                      <input
                        type="text"
                        value={shopConfig.shopName}
                        onChange={(e) =>
                          setShopConfig((p) => ({ ...p, shopName: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">ประเภทร้าน</label>
                      <input
                        type="text"
                        value={shopConfig.category}
                        onChange={(e) =>
                          setShopConfig((p) => ({ ...p, category: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">เบอร์โทรติดต่อร้าน</label>
                      <input
                        type="text"
                        value={shopConfig.phone}
                        onChange={(e) => setShopConfig((p) => ({ ...p, phone: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">ที่อยู่ร้าน</label>
                      <textarea
                        rows={3}
                        value={shopConfig.address}
                        onChange={(e) =>
                          setShopConfig((p) => ({ ...p, address: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Interactive Google Map Pin Selector */}
                  <div className="lg:col-span-7">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                        <MapPin className="h-5 w-5 text-rose-500" />
                        ปักหมุดตำแหน่งร้าน (เชื่อม Google Maps)
                      </h3>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-mono text-slate-600">
                        {shopConfig.mapPin.lat}, {shopConfig.mapPin.lng}
                      </span>
                    </div>
                    <p className="mb-3 text-xs text-slate-500">
                      คลิกตำแหน่งใดก็ได้บนแผนที่เพื่อย้ายหมุดร้าน ระบบจะสร้างลิงก์นำทาง Google Maps ให้ลูกค้าอัตโนมัติ
                    </p>

                    <div
                      onClick={handleMapClick}
                      className="relative h-72 w-full cursor-crosshair overflow-hidden rounded-2xl border-2 border-slate-200 bg-[#e8f0e6]"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)',
                        backgroundSize: '36px 36px',
                      }}
                    >
                      {/* Stylized river & roads */}
                      <div className="pointer-events-none absolute -left-10 top-1/3 h-14 w-[120%] -rotate-6 bg-sky-300/60" />
                      <div className="pointer-events-none absolute left-1/4 top-0 h-full w-3 bg-amber-200/80" />
                      <div className="pointer-events-none absolute left-0 top-2/3 h-3 w-full bg-white/90" />

                      {/* Pin */}
                      <motion.div
                        animate={{
                          left: `${shopConfig.mapPin.x}%`,
                          top: `${shopConfig.mapPin.y}%`,
                        }}
                        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                        className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
                      >
                        <div className="flex flex-col items-center">
                          <div className="mb-1 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg">
                            {shopConfig.shopName}
                          </div>
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 text-white shadow-xl ring-4 ring-rose-200">
                            <MapPin className="h-5 w-5" />
                          </div>
                        </div>
                      </motion.div>

                      <div className="absolute bottom-3 left-3 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow">
                        Google Maps Pin Ready
                      </div>
                      <a
                        href={`https://www.google.com/maps?q=${shopConfig.mapPin.lat},${shopConfig.mapPin.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-indigo-700"
                      >
                        เปิดใน Google Maps <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Template Selection with Desktop & Phone Preview */}
              {step === 2 && (
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-5">
                    <h3 className="text-lg font-bold text-slate-900">เลือกเทมเพลตหน้าร้านของคุณ</h3>
                    <p className="text-xs text-slate-500">
                      ทุกเทมเพลตรองรับทั้งหน้าจอ Desktop และมือถือ พร้อมปรับสีตามแบรนด์ร้านได้
                    </p>
                    <div className="space-y-3 pt-2">
                      {TEMPLATES.map((tpl) => {
                        const selected = shopConfig.templateId === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            onClick={() =>
                              setShopConfig((p) => ({ ...p, templateId: tpl.id }))
                            }
                            className={`w-full rounded-2xl border-2 p-4 text-left transition ${
                              selected
                                ? 'border-indigo-600 bg-indigo-50/60 shadow-sm'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2.5">
                                <span
                                  className={`h-4 w-4 rounded-full bg-gradient-to-br ${tpl.accent}`}
                                />
                                <span className="font-bold text-slate-900">{tpl.name}</span>
                              </div>
                              {selected && (
                                <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                                  กำลังใช้งาน
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-600">{tpl.tagline}</p>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {tpl.features.map((f, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                                >
                                  {f}
                                </span>
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live Device Preview */}
                  <div className="flex flex-col rounded-3xl border border-slate-200 bg-slate-100/80 p-5 lg:col-span-7">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        ตัวอย่าง Layout: {selectedTemplate.name}
                      </span>
                      <div className="flex rounded-xl bg-white p-1 shadow-sm">
                        <button
                          onClick={() => setPreviewDevice('desktop')}
                          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            previewDevice === 'desktop'
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Monitor className="h-3.5 w-3.5" /> Desktop
                        </button>
                        <button
                          onClick={() => setPreviewDevice('phone')}
                          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            previewDevice === 'phone'
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Smartphone className="h-3.5 w-3.5" /> Phone
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-1 items-center justify-center">
                      <motion.div
                        layout
                        className={`overflow-hidden border-4 border-slate-800 bg-white shadow-2xl ${
                          previewDevice === 'phone'
                            ? 'w-[270px] rounded-[34px]'
                            : 'w-full rounded-2xl'
                        }`}
                      >
                        {/* Mock Browser/App Header */}
                        <div
                          className={`bg-gradient-to-r ${selectedTemplate.accent} p-4 text-white`}
                        >
                          <div className="flex items-center justify-between text-xs opacity-90">
                            <span>โต๊ะ T-04 (QR)</span>
                            <span>โหมดผู้สูงอายุ 🔊</span>
                          </div>
                          <div className="mt-1.5 text-base font-extrabold">
                            {shopConfig.shopName}
                          </div>
                          <div className="mt-2 flex gap-1.5 text-[10px]">
                            <span className="rounded-full bg-white/25 px-2 py-0.5">สั่งอาหาร</span>
                            <span className="rounded-full bg-white/20 px-2 py-0.5">จองโต๊ะ</span>
                            <span className="rounded-full bg-white/20 px-2 py-0.5">จองกิจกรรม</span>
                          </div>
                        </div>

                        {/* Mock Body */}
                        <div
                          className={`p-3.5 ${
                            selectedTemplate.previewLayout === 'dark-bistro'
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-50 text-slate-900'
                          }`}
                        >
                          <div
                            className={`grid gap-2.5 ${
                              previewDevice === 'phone' ? 'grid-cols-1' : 'grid-cols-3'
                            }`}
                          >
                            {['ผัดไทยกุ้งสด ฿129', 'ต้มยำกุ้ง ฿220', 'ชาไทยโบราณ ฿65'].map(
                              (item, i) => (
                                <div
                                  key={i}
                                  className={`rounded-xl p-2.5 shadow-sm ${
                                    selectedTemplate.previewLayout === 'dark-bistro'
                                      ? 'bg-slate-800'
                                      : 'bg-white'
                                  }`}
                                >
                                  <div className="mb-2 h-14 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 opacity-80" />
                                  <div className="text-xs font-bold">{item}</div>
                                  <div className="mt-1.5 inline-block rounded-md bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                    + ใส่ตะกร้า
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Roles & Staff Questions (Stagger Cards: Checkbox Left, Description Right) */}
              {step === 3 && (
                <div className="space-y-8">
                  {/* Question 1 Header + Solo Owner Option */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                        คำถามที่ 1
                      </span>
                      <h3 className="mt-2 text-lg font-extrabold text-slate-900">
                        ร้านค้าของคุณมีตำแหน่งอะไรบ้าง?
                      </h3>
                      <p className="text-xs text-slate-500">
                        ติ๊กเลือกตำแหน่งที่มีในร้าน (ช่องติ๊กอยู่ซ้าย คำอธิบายหน้าที่อยู่ขวา) หรือหากทำคนเดียวให้เลือกโหมดด้านขวา
                      </p>
                    </div>

                    <button
                      onClick={toggleSoloMode}
                      className={`flex items-center gap-2.5 rounded-2xl border-2 px-4 py-3 text-left transition ${
                        shopConfig.isSolo
                          ? 'border-amber-500 bg-amber-50 text-amber-900 shadow-md'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-amber-300'
                      }`}
                    >
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-lg border-2 ${
                          shopConfig.isSolo
                            ? 'border-amber-600 bg-amber-500 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {shopConfig.isSolo && <Check className="h-4 w-4" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-extrabold">
                          <User className="h-4 w-4 text-amber-600" />
                          ในร้านมีคนเดียว (Solo Owner)
                        </div>
                        <div className="text-[11px] opacity-80">
                          ข้ามไปเลือกฟังก์ชันเสริมสำหรับทำร้านคนเดียว (ข้อ 4)
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Stagger Animated Role Cards (Checkbox Left, Description Right) */}
                  {!shopConfig.isSolo ? (
                    <>
                      <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="show"
                        className="grid gap-4 md:grid-cols-2"
                      >
                        {STAFF_ROLES.map((role) => {
                          const checked = shopConfig.selectedRoles.includes(role.id);
                          return (
                            <motion.div
                              key={role.id}
                              variants={staggerItem}
                              onClick={() => toggleRole(role.id)}
                              className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 transition ${
                                checked
                                  ? `${role.color} border-indigo-500 shadow-sm`
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              {/* Checkbox on the LEFT */}
                              <div className="pt-0.5">
                                <div
                                  className={`flex h-6 w-6 items-center justify-center rounded-lg border-2 transition ${
                                    checked
                                      ? 'border-indigo-600 bg-indigo-600 text-white'
                                      : 'border-slate-300 bg-white'
                                  }`}
                                >
                                  {checked && <Check className="h-4 w-4" />}
                                </div>
                              </div>

                              {/* Description & Functions on the RIGHT */}
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="text-sm font-extrabold text-slate-900">
                                    {role.name}
                                  </h4>
                                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 shadow-xs">
                                    {role.badge}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs text-slate-600">{role.shortDesc}</p>
                                <ul className="mt-2.5 space-y-1">
                                  {role.functions.map((fn, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-1.5 text-xs text-slate-700"
                                    >
                                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                                      <span>{fn}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </motion.div>
                          );
                        })}
                      </motion.div>

                      {/* Question 2 & Question 3 */}
                      <div className="grid gap-6 border-t border-slate-200 pt-6 md:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            คำถามที่ 2
                          </span>
                          <h4 className="mt-2 text-base font-bold text-slate-900">
                            ใครเป็นคนรับเงินและอัปเดตสถานะชำระเงินลูกค้า?
                          </h4>
                          <div className="mt-3 grid grid-cols-2 gap-3">
                            {[
                              { id: 'waiter', label: 'พนักงานเสิร์ฟ', sub: 'เดินเก็บเงินที่โต๊ะ' },
                              { id: 'counter', label: 'เคาท์เตอร์', sub: 'ลูกค้าจ่ายที่หน้าเคาท์เตอร์' },
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                onClick={() =>
                                  setShopConfig((p) => ({ ...p, paymentCollector: opt.id }))
                                }
                                className={`rounded-xl border-2 p-3 text-left transition ${
                                  shopConfig.paymentCollector === opt.id
                                    ? 'border-indigo-600 bg-white shadow-sm'
                                    : 'border-slate-200 bg-white/60 hover:bg-white'
                                }`}
                              >
                                <div className="text-sm font-bold text-slate-900">{opt.label}</div>
                                <div className="text-[11px] text-slate-500">{opt.sub}</div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
                            คำถามที่ 3
                          </span>
                          <h4 className="mt-2 text-base font-bold text-slate-900">
                            ใครเป็นคนรับออเดอร์หลักของร้าน?
                          </h4>
                          <div className="mt-3 grid grid-cols-2 gap-3">
                            {[
                              { id: 'waiter', label: 'พนักงานเสิร์ฟ', sub: 'รับออเดอร์ที่โต๊ะ / ยืนยัน QR' },
                              { id: 'counter', label: 'เคาท์เตอร์', sub: 'สั่งหน้าร้าน / คีย์ลงเครื่อง' },
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                onClick={() =>
                                  setShopConfig((p) => ({ ...p, orderTaker: opt.id }))
                                }
                                className={`rounded-xl border-2 p-3 text-left transition ${
                                  shopConfig.orderTaker === opt.id
                                    ? 'border-indigo-600 bg-white shadow-sm'
                                    : 'border-slate-200 bg-white/60 hover:bg-white'
                                }`}
                              >
                                <div className="text-sm font-bold text-slate-900">{opt.label}</div>
                                <div className="text-[11px] text-slate-500">{opt.sub}</div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Question 4: Solo Owner Extra Functions (Stagger Cards) */
                    <div className="rounded-3xl border-2 border-amber-200 bg-amber-50/50 p-6">
                      <div className="mb-4">
                        <span className="rounded-full bg-amber-200 px-3 py-1 text-xs font-bold text-amber-900">
                          คำถามที่ 4 — โหมดทำร้านคนเดียว (Solo Owner)
                        </span>
                        <h4 className="mt-2 text-lg font-extrabold text-slate-900">
                          เลือกฟังก์ชันเสริมที่ดึงมาจากโรลต่างๆ เพื่อช่วยให้ทำร้านคนเดียวได้คล่องตัว
                        </h4>
                      </div>

                      <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="show"
                        className="grid gap-3.5 md:grid-cols-2"
                      >
                        {SOLO_EXTRA_FUNCTIONS.map((fn) => {
                          const checked = shopConfig.soloFunctions.includes(fn.id);
                          return (
                            <motion.div
                              key={fn.id}
                              variants={staggerItem}
                              onClick={() => toggleSoloFunction(fn.id)}
                              className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border-2 bg-white p-4 transition ${
                                checked
                                  ? 'border-amber-500 shadow-sm'
                                  : 'border-slate-200 hover:border-amber-300'
                              }`}
                            >
                              <div
                                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 ${
                                  checked
                                    ? 'border-amber-500 bg-amber-500 text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {checked && <Check className="h-4 w-4" />}
                              </div>
                              <div>
                                <div className="text-sm font-bold text-slate-900">{fn.name}</div>
                                <div className="mt-0.5 inline-block rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                  {fn.sourceRole}
                                </div>
                                <p className="mt-1.5 text-xs text-slate-600">{fn.desc}</p>
                              </div>
                            </motion.div>
                          );
                        })}
                      </motion.div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: Queue Display Board Add-on (ChaTraMue Inspired) */}
              {step === 4 && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <MonitorPlay className="h-5 w-5 text-amber-600" />
                        <h3 className="text-lg font-extrabold text-slate-900">
                          ในร้านมีจอแสดงผลอัปเดตสถานะออเดอร์ให้ลูกค้าดูหรือไม่?
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        แสดงคิว "กำลังทำ" และ "พร้อมรับ" อัตโนมัติ (อินสไปร์ชาตรามือ) — แพ็กเกจเสริม +฿
                        {shopConfig.queueAddonPrice}/เดือน
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setShopConfig((p) => ({
                          ...p,
                          enableQueueDisplay: !p.enableQueueDisplay,
                        }))
                      }
                      className={`rounded-2xl px-5 py-2.5 text-sm font-extrabold transition ${
                        shopConfig.enableQueueDisplay
                          ? 'bg-amber-600 text-white shadow-md hover:bg-amber-700'
                          : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {shopConfig.enableQueueDisplay
                        ? '✓ เปิดใช้งานจอคิว (+฿299/เดือน)'
                        : 'เปิดอัปเกรดจอคิวหน้าร้าน'}
                    </button>
                  </div>

                  {shopConfig.enableQueueDisplay ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-800">
                          เลือก Layout จอแสดงผลที่ต้องการ
                        </h4>
                        <button
                          onClick={() => setActivePortal('queue')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                        >
                          เปิดดูจอคิวแบบเต็มหน้าจอ <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid gap-4 md:grid-cols-3">
                        {QUEUE_DISPLAY_LAYOUTS.map((layout) => {
                          const selected = shopConfig.queueDisplayLayout === layout.id;
                          return (
                            <div
                              key={layout.id}
                              onClick={() =>
                                setShopConfig((p) => ({ ...p, queueDisplayLayout: layout.id }))
                              }
                              className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                                selected
                                  ? 'border-amber-500 bg-amber-50/40 shadow-md'
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              {/* Mini Visual Mockup */}
                              <div className="mb-3 h-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-900 p-2">
                                {layout.previewStyle === 'split-gold' && (
                                  <div className="grid h-full grid-cols-2 gap-1.5">
                                    <div className="rounded-lg bg-amber-950/90 p-2 text-amber-200">
                                      <div className="text-[9px] font-bold">กำลังเตรียม</div>
                                      <div className="mt-1 text-base font-black">A02 A03</div>
                                    </div>
                                    <div className="rounded-lg bg-gradient-to-b from-amber-400 to-amber-500 p-2 text-slate-950">
                                      <div className="text-[9px] font-bold">พร้อมรับ</div>
                                      <div className="mt-1 text-xl font-black">A01 A04</div>
                                    </div>
                                  </div>
                                )}
                                {layout.previewStyle === 'split-promo' && (
                                  <div className="grid h-full grid-cols-12 gap-1.5">
                                    <div className="col-span-7 rounded-lg bg-slate-800 p-2 text-white">
                                      <div className="text-[9px] text-emerald-400">READY: A01</div>
                                      <div className="mt-1 text-[9px] text-slate-400">
                                        COOKING: A02, A03
                                      </div>
                                    </div>
                                    <div className="col-span-5 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 p-2 text-[9px] font-bold text-white">
                                      โปรโมชั่น & กิจกรรมยิงธนู
                                    </div>
                                  </div>
                                )}
                                {layout.previewStyle === 'vertical' && (
                                  <div className="flex h-full flex-col gap-1.5">
                                    <div className="flex-1 rounded-lg bg-emerald-500 p-1.5 text-center text-white">
                                      <div className="text-[8px]">เชิญรับอาหาร</div>
                                      <div className="text-base font-black leading-none">A01</div>
                                    </div>
                                    <div className="rounded-lg bg-slate-800 p-1 text-center text-[9px] text-amber-300">
                                      กำลังทำ: A02 • A03
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-extrabold text-slate-900">
                                  {layout.name}
                                </span>
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                  {layout.tag}
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                {layout.desc}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                      ยังไม่ได้เลือกใช้จอแสดงผลคิว — คุณสามารถกลับมาอัปเกรดเพิ่มได้ทุกเมื่อ
                    </div>
                  )}
                </div>
              )}

              {/* STEP 5: Summary & Launch */}
              {step === 5 && (
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                      <Sparkles className="h-3.5 w-3.5" /> พร้อมเปิดใช้งานระบบร้านค้าของคุณแล้ว
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-900">
                      {shopConfig.shopName}
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <div className="text-xs text-slate-500">เทมเพลตหน้าร้าน</div>
                        <div className="mt-1 font-bold text-slate-900">{selectedTemplate.name}</div>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <div className="text-xs text-slate-500">โครงสร้างทีม</div>
                        <div className="mt-1 font-bold text-slate-900">
                          {shopConfig.isSolo
                            ? `ทำคนเดียว (${shopConfig.soloFunctions.length} ฟังก์ชันเสริม)`
                            : `${shopConfig.selectedRoles.length} ตำแหน่ง`}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <div className="text-xs text-slate-500">ผู้รับเงิน / ผู้รับออเดอร์</div>
                        <div className="mt-1 font-bold text-slate-900">
                          {shopConfig.isSolo
                            ? 'เจ้าของร้านดูแลทั้งหมด'
                            : `รับเงิน: ${
                                shopConfig.paymentCollector === 'waiter'
                                  ? 'พนักงานเสิร์ฟ'
                                  : 'เคาท์เตอร์'
                              } • รับออเดอร์: ${
                                shopConfig.orderTaker === 'waiter' ? 'พนักงานเสิร์ฟ' : 'เคาท์เตอร์'
                              }`}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <div className="text-xs text-slate-500">จอแสดงผลคิวหน้าร้าน</div>
                        <div className="mt-1 font-bold text-slate-900">
                          {shopConfig.enableQueueDisplay
                            ? QUEUE_DISPLAY_LAYOUTS.find(
                                (l) => l.id === shopConfig.queueDisplayLayout
                              )?.name
                            : 'ไม่ได้เปิดใช้งาน'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl bg-slate-900 p-6 text-white lg:col-span-5">
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      สรุปค่าเช่าระบบ Shrent
                    </div>
                    <div className="mt-4 space-y-2.5 border-b border-white/10 pb-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-300">แพ็กเกจหลักระบบจัดการร้าน</span>
                        <span className="font-bold">฿{shopConfig.basePrice}</span>
                      </div>
                      {shopConfig.enableQueueDisplay && (
                        <div className="flex justify-between text-amber-300">
                          <span>Add-on จอคิวหน้าร้าน (ChaTraMue Style)</span>
                          <span className="font-bold">+฿{shopConfig.queueAddonPrice}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-emerald-300">
                        <span>AI อ่านออกเสียง + โหมดผู้สูงอายุ</span>
                        <span className="font-bold">รวมในแพ็กเกจ</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between">
                      <span className="text-sm text-slate-300">รวมทั้งสิ้น / เดือน</span>
                      <span className="text-3xl font-black text-white">
                        ฿{totalMonthly.toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-6 space-y-2.5">
                      <button
                        onClick={() => {
                          setShopConfig((p) => ({ ...p, onboardingCompleted: true }));
                          setSubTab('operations');
                        }}
                        className="w-full rounded-2xl bg-indigo-500 py-3 text-sm font-extrabold text-white transition hover:bg-indigo-400"
                      >
                        เปิดร้าน & เข้าสู่ระบบจัดการร้านค้า
                      </button>
                      <button
                        onClick={() => setActivePortal('customer')}
                        className="w-full rounded-2xl bg-white/10 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
                      >
                        ทดสอบสั่งอาหารในมุมมองลูกค้า
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Step Footer Buttons */}
              <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
                <button
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" /> ย้อนกลับ
                </button>
                {step < 5 && (
                  <button
                    onClick={() => setStep((s) => Math.min(5, s + 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    ขั้นตอนถัดไป <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        /* MERCHANT OPERATIONS DASHBOARD (Counter, Kitchen, Payment, Table QR) */
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Live Orders & Payment Status Control */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <ChefHat className="h-5 w-5 text-indigo-600" />
                จัดการออเดอร์ & การชำระเงิน (อัปเดตไปจอคิวทันที)
              </h3>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                ผู้รับเงิน:{' '}
                {shopConfig.isSolo
                  ? 'เจ้าของร้าน'
                  : shopConfig.paymentCollector === 'waiter'
                  ? 'พนักงานเสิร์ฟ'
                  : 'เคาท์เตอร์'}
              </span>
            </div>

            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-xl bg-slate-900 px-2.5 py-1 text-sm font-black text-amber-300">
                        คิว {ord.queueNumber}
                      </span>
                      <span className="rounded-xl bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800">
                        โต๊ะ {ord.tableNumber}
                      </span>
                      <span className="text-sm font-bold text-slate-800">{ord.customerName}</span>
                    </div>
                    <span className="text-xs text-slate-500">เวลา {ord.createdAt} น.</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {ord.items.map((it, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {it.name} × {it.qty}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    {/* Order Status Buttons */}
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'pending', label: 'รอรับ' },
                        { id: 'preparing', label: 'กำลังทำ' },
                        { id: 'ready', label: 'พร้อมรับ' },
                        { id: 'completed', label: 'เสร็จสิ้น' },
                      ].map((st) => (
                        <button
                          key={st.id}
                          onClick={() => updateOrderStatus(ord.id, st.id, 'ครัว/เคาท์เตอร์')}
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                            ord.status === st.id
                              ? st.id === 'ready'
                                ? 'bg-emerald-600 text-white'
                                : st.id === 'preparing'
                                ? 'bg-amber-500 text-white'
                                : 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    {/* Payment Status Control */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        ฿{ord.total.toLocaleString()}
                      </span>
                      {ord.paymentStatus === 'paid' ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                          <Receipt className="h-3.5 w-3.5" /> ชำระแล้ว ({ord.updatedBy})
                        </span>
                      ) : (
                        <button
                          onClick={() => markOrderPaid(ord.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-rose-700"
                        >
                          <CreditCard className="h-3.5 w-3.5" /> กดยืนยันรับเงินแล้ว
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Advance Bookings (Counter Assigns Table) + Walk-in Table QR */}
          <div className="space-y-6 lg:col-span-5">
            {/* Counter Booking Queue */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <CalendarClock className="h-5 w-5 text-emerald-600" />
                คิวจองล่วงหน้า (เคาท์เตอร์จัดเลขโต๊ะ)
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                เมื่อลูกค้ามาถึงร้านและแจ้งเลขคิว เคาท์เตอร์สามารถกำหนดเลขโต๊ะให้ตรงตามหมายเหตุได้ทันที
              </p>

              <div className="mt-4 space-y-3">
                {bookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-black text-white">
                          {bk.queueCode}
                        </span>
                        <span className="text-sm font-bold text-slate-900">{bk.customerName}</span>
                      </div>
                      <span className="text-xs font-semibold text-slate-600">
                        {bk.guests} ท่าน • {bk.time} น.
                      </span>
                    </div>
                    {bk.note && (
                      <div className="mt-2 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
                        หมายเหตุ: "{bk.note}"
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2">
                      {bk.assignedTable ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">
                          ✓ จัดโต๊ะแล้ว: {bk.assignedTable}
                        </span>
                      ) : (
                        <div className="flex w-full items-center gap-2">
                          <input
                            type="text"
                            placeholder="ระบุเลขโต๊ะ เช่น T-08"
                            value={tableInputMap[bk.id] || ''}
                            onChange={(e) =>
                              setTableInputMap((prev) => ({ ...prev, [bk.id]: e.target.value }))
                            }
                            className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                          <button
                            onClick={() =>
                              assignTableToBooking(bk.id, tableInputMap[bk.id] || 'T-08')
                            }
                            className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                          >
                            จัดเลขโต๊ะ
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Walk-in QR Generator */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <QrCode className="h-5 w-5 text-indigo-600" />
                QR Code ประจำโต๊ะ (สำหรับลูกค้า Walk-in)
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                ลูกค้า Walk-in สแกน QR ที่โต๊ะ ระบบจะล็อกเลขโต๊ะให้ทั้งหน้าสั่งอาหารและเช็คเอาท์อัตโนมัติ
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {['T-01', 'T-02', 'T-03', 'T-04', 'T-05', 'T-06'].map((tbl) => (
                  <div
                    key={tbl}
                    className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center"
                  >
                    <QrCode className="h-10 w-10 text-slate-800" />
                    <span className="mt-1.5 text-xs font-extrabold text-indigo-700">โต๊ะ {tbl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
