import React from 'react';
import { motion } from 'framer-motion';
import {
  Store,
  UtensilsCrossed,
  MonitorPlay,
  ShieldCheck,
  Volume2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Users,
  MapPin,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const PORTAL_CARDS = [
  {
    id: 'merchant',
    title: 'ฝั่งร้านค้า (Merchant)',
    subtitle: 'เปิดร้านแบบ Step-by-Step + จัดการออเดอร์/โต๊ะ',
    icon: Store,
    gradient: 'from-indigo-600 to-blue-600',
    bgTint: 'bg-indigo-50',
    textTint: 'text-indigo-700',
    highlights: [
      'เลือกเทมเพลตพร้อมพรีวิว Desktop & Phone',
      'การ์ดเลือกตำแหน่งแบบ Stagger + โหมดทำร้านคนเดียว',
      'ปักหมุด Google Map & อัปเกรดจอคิวชาตรามือ',
      'เคาท์เตอร์จัดเลขโต๊ะ & อัปเดตสถานะชำระเงิน',
    ],
  },
  {
    id: 'customer',
    title: 'ฝั่งลูกค้า (Customer)',
    subtitle: 'สั่งอาหาร QR/จองโต๊ะ + กิจกรรม + โหมดผู้สูงอายุ',
    icon: UtensilsCrossed,
    gradient: 'from-emerald-600 to-teal-600',
    bgTint: 'bg-emerald-50',
    textTint: 'text-emerald-700',
    highlights: [
      'Walk-in สแกน QR โต๊ะ หรือ จองล่วงหน้าพร้อมหมายเหตุ',
      'แสดงเลขโต๊ะชัดเจนทั้งหน้าสั่งอาหารและเช็คเอาท์',
      'จองกิจกรรมในร้าน (ยิงธนู, ขี่ม้า, ยิงปืน) เป็นรอบเวลา',
      'โหมดผู้สูงอายุ: การ์ดใหญ่พิเศษ + เสียง AI โต้ตอบ',
    ],
  },
  {
    id: 'queue',
    title: 'จอคิวหน้าร้าน (Queue Display)',
    subtitle: 'อัปเดตสถานะออเดอร์เรียลไทม์ อินสไปร์ชาตรามือ',
    icon: MonitorPlay,
    gradient: 'from-amber-500 to-orange-600',
    bgTint: 'bg-amber-50',
    textTint: 'text-amber-700',
    highlights: [
      '3 Layout เลือกได้ (ChaTraMue Classic / Bistro / Vertical)',
      'เชื่อมข้อมูลสดกับออเดอร์ที่ลูกค้าสั่งและครัวกดอัปเดต',
      'มีปุ่มเสียงเรียกคิวภาษาไทยอัตโนมัติ',
    ],
  },
  {
    id: 'admin',
    title: 'แอดมินแพลตฟอร์ม (Admin)',
    subtitle: 'คุมร้านค้า KYC + AI ตรวจสินค้าผิดกฎหมาย + การเงิน',
    icon: ShieldCheck,
    gradient: 'from-rose-600 to-pink-600',
    bgTint: 'bg-rose-50',
    textTint: 'text-rose-700',
    highlights: [
      'ตรวจสอบข้อมูลร้านค้า & บัตรประชาชนผู้เปิดร้าน',
      'AI สแกนรูป ชื่อ และรายละเอียดเมนูผิดกฎหมาย',
      'ตรวจสอบยอดชำระแพ็กเกจและรายรับ-รายจ่ายแต่ละร้าน',
    ],
  },
];

export default function HomeHub() {
  const { setActivePortal, speak, shopConfig, orders, bookings } = useApp();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 text-white shadow-2xl sm:p-12"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-fuchsia-500/15 blur-3xl" />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3.5 py-1.5 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Prototype — กดทดลองเล่นได้ครบทุกบทบาท (เชื่อมต่อข้อมูลสดร่วมกัน)
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Shrent — เช่าเว็บระบบจัดการร้านค้า
              <span className="block bg-gradient-to-r from-amber-300 via-rose-300 to-indigo-300 bg-clip-text text-transparent">
                ปรับแต่งได้ตามโครงสร้างร้านคุณ
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              ตั้งแต่ร้านเล็กทำคนเดียวจนถึงร้านอาหารขนาดใหญ่พร้อมโซนกิจกรรม รองรับการสั่งอาหารผ่าน QR,
              จองโต๊ะล่วงหน้า, จอคิวอินสไปร์ชาตรามือ, โหมดผู้สูงอายุพร้อมเสียง AI โต้ตอบ และระบบแอดมินตรวจเมนูด้วย AI
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => setActivePortal('merchant')}
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-indigo-50"
              >
                <Store className="h-4 w-4 text-indigo-600" />
                เริ่มทดลองเปิดร้าน (Step-by-Step)
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setActivePortal('customer')}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <UtensilsCrossed className="h-4 w-4 text-emerald-300" />
                ลองมุมมองลูกค้า / โหมดผู้สูงอายุ
              </button>
              <button
                onClick={() =>
                  speak(
                    'ยินดีต้อนรับสู่ ชเรนท์ แพลตฟอร์มเช่าเว็บระบบจัดการร้านค้าอัจฉริยะ คุณสามารถทดลองใช้งานได้ทั้งฝั่งร้านค้า ฝั่งลูกค้า จอคิวหน้าร้าน และฝั่งแอดมินครับ'
                  )
                }
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
              >
                <Volume2 className="h-4 w-4" />
                ฟัง AI แนะนำระบบ
              </button>
            </div>
          </div>

          {/* Live System Status Mini Card */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md lg:col-span-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              สถานะร้านสาธิตปัจจุบัน (Live Sync)
            </div>
            <div className="mt-2 text-lg font-bold text-white">{shopConfig.shopName}</div>
            <div className="mt-3 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-sky-300" /> โครงสร้างทีม
                </span>
                <span className="font-semibold text-white">
                  {shopConfig.isSolo ? 'ทำร้านคนเดียว (Solo)' : `${shopConfig.selectedRoles.length} ตำแหน่ง`}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
                <span className="flex items-center gap-1.5">
                  <MonitorPlay className="h-3.5 w-3.5 text-amber-300" /> ออเดอร์กำลังทำงาน
                </span>
                <span className="font-semibold text-amber-300">{orders.length} ออเดอร์</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-emerald-300" /> คิวจองโต๊ะล่วงหน้า
                </span>
                <span className="font-semibold text-emerald-300">{bookings.length} รายการ</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
                <span className="flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-rose-300" /> จองกิจกรรมในร้าน
                </span>
                <span className="font-semibold text-rose-200">ยิงธนู / ขี่ม้า / ยิงปืน</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Portal Grid */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {PORTAL_CARDS.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              onClick={() => setActivePortal(card.id)}
              className="group cursor-pointer rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.gradient} text-white shadow-md`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700">
                      {card.title}
                    </h2>
                    <p className="text-xs text-slate-500">{card.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${card.bgTint} ${card.textTint} transition group-hover:translate-x-1`}
                >
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>

              <ul className="mt-5 space-y-2">
                {card.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
