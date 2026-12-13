import React from 'react';
import { motion } from 'framer-motion';
import { Volume2, MonitorPlay, Sparkles, Clock, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QUEUE_DISPLAY_LAYOUTS } from '../data/mockData';

export default function QueueDisplay() {
  const { shopConfig, setShopConfig, orders, speak } = useApp();

  const preparingOrders = orders.filter(
    (o) => o.status === 'preparing' || o.status === 'pending'
  );
  const readyOrders = orders.filter((o) => o.status === 'ready');

  const announceQueue = (order) => {
    speak(
      `ขอเชิญคิวหมายเลข ${order.queueNumber} โต๊ะ ${order.tableNumber} รับอาหารได้ที่เคาท์เตอร์ครับ`
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Control Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <MonitorPlay className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              จอแสดงผลสถานะคิวหน้าร้าน (Live Sync)
            </div>
            <div className="text-xs text-slate-500">
              อินสไปร์ชาตรามือ — สลับ Layout และกดปุ่มลำโพงเพื่อทดสอบเสียงเรียกคิวได้ทันที
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {QUEUE_DISPLAY_LAYOUTS.map((l) => (
            <button
              key={l.id}
              onClick={() => setShopConfig((p) => ({ ...p, queueDisplayLayout: l.id }))}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                shopConfig.queueDisplayLayout === l.id
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {l.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* LAYOUT 1: ChaTraMue Classic */}
      {shopConfig.queueDisplayLayout === 'chatramue-classic' && (
        <div className="overflow-hidden rounded-3xl border-4 border-amber-900/20 bg-[#2a1810] text-white shadow-2xl">
          {/* Top Brand Banner */}
          <div className="flex items-center justify-between border-b border-amber-500/30 bg-gradient-to-r from-[#3e2214] via-[#592f1a] to-[#3e2214] px-8 py-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                ORDER STATUS DISPLAY
              </div>
              <h2 className="text-2xl font-black tracking-tight text-amber-100 sm:text-3xl">
                {shopConfig.shopName}
              </h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-amber-200/80">อัปเดตอัตโนมัติ</div>
              <div className="text-lg font-extrabold text-amber-300">
                กำลังทำ {preparingOrders.length} • พร้อมรับ {readyOrders.length}
              </div>
            </div>
          </div>

          {/* 2-Column Split */}
          <div className="grid min-h-[440px] md:grid-cols-2">
            {/* LEFT: Preparing */}
            <div className="border-b border-amber-500/20 p-6 md:border-b-0 md:border-r sm:p-8">
              <div className="mb-6 flex items-center gap-2 text-amber-300">
                <Clock className="h-6 w-6" />
                <h3 className="text-xl font-black uppercase tracking-wide">
                  กำลังเตรียม / Preparing
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {preparingOrders.map((ord) => (
                  <motion.div
                    layout
                    key={ord.id}
                    className="rounded-2xl border border-amber-500/30 bg-amber-950/60 p-4 text-center"
                  >
                    <div className="text-4xl font-black tracking-wider text-amber-100 sm:text-5xl">
                      {ord.queueNumber}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-amber-300/80">
                      โต๊ะ {ord.tableNumber}
                    </div>
                  </motion.div>
                ))}
                {preparingOrders.length === 0 && (
                  <div className="col-span-2 py-12 text-center text-sm text-amber-200/60">
                    ไม่มีคิวกำลังเตรียม
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Ready for Pickup (ChaTraMue Signature Gold/Bright Highlight) */}
            <div className="bg-gradient-to-b from-amber-400 via-amber-500 to-orange-500 p-6 text-slate-950 sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-7 w-7 text-slate-950" />
                  <h3 className="text-xl font-black uppercase tracking-wide">
                    พร้อมรับแล้ว / Ready
                  </h3>
                </div>
                <span className="rounded-full bg-slate-950/15 px-3 py-1 text-xs font-extrabold">
                  คลิกคิวเพื่อเรียกเสียง
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {readyOrders.map((ord) => (
                  <motion.button
                    layout
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    key={ord.id}
                    onClick={() => announceQueue(ord)}
                    className="group relative rounded-2xl bg-white p-5 text-center shadow-xl transition"
                  >
                    <div className="text-5xl font-black tracking-wider text-slate-950 sm:text-6xl">
                      {ord.queueNumber}
                    </div>
                    <div className="mt-2 flex items-center justify-center gap-1.5 text-xs font-extrabold text-amber-700">
                      <span>โต๊ะ {ord.tableNumber}</span>
                      <Volume2 className="h-4 w-4 text-amber-600 group-hover:animate-bounce" />
                    </div>
                  </motion.button>
                ))}
                {readyOrders.length === 0 && (
                  <div className="col-span-2 py-12 text-center text-sm font-bold text-slate-900/60">
                    ยังไม่มีคิวพร้อมรับ
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAYOUT 2: Bistro Split + Promo */}
      {shopConfig.queueDisplayLayout === 'bistro-promo' && (
        <div className="grid overflow-hidden rounded-3xl bg-slate-950 text-white shadow-2xl lg:grid-cols-12">
          <div className="p-8 lg:col-span-7">
            <h2 className="text-2xl font-black text-white">{shopConfig.shopName}</h2>
            <div className="mt-6">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                เชิญรับอาหาร (Ready)
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {readyOrders.map((ord) => (
                  <button
                    key={ord.id}
                    onClick={() => announceQueue(ord)}
                    className="flex items-center gap-3 rounded-2xl bg-emerald-500 px-6 py-4 text-slate-950 shadow-lg hover:bg-emerald-400"
                  >
                    <span className="text-4xl font-black">{ord.queueNumber}</span>
                    <Volume2 className="h-5 w-5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                กำลังปรุง (Preparing)
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {preparingOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xl font-bold text-slate-200"
                  >
                    {ord.queueNumber}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-8 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                <Sparkles className="h-3.5 w-3.5" /> กิจกรรมแนะนำวันนี้
              </span>
              <h3 className="mt-4 text-3xl font-black leading-tight">
                ยิงธนู & ขี่ม้าริมน้ำ
              </h3>
              <p className="mt-2 text-sm text-indigo-100">
                ระหว่างรออาหาร สแกน QR ที่โต๊ะเพื่อจองรอบกิจกรรมได้เลย มีครูฝึกดูแลทุกช่วงเวลา!
              </p>
            </div>
            <div className="mt-8 rounded-2xl bg-white/15 p-4 text-xs backdrop-blur">
              โปรพิเศษ: สั่งอาหารครบ ฿500 รับส่วนลดกิจกรรมยิงธนูทันที ฿50
            </div>
          </div>
        </div>
      )}

      {/* LAYOUT 3: Compact Vertical */}
      {shopConfig.queueDisplayLayout === 'compact-vertical' && (
        <div className="mx-auto max-w-md overflow-hidden rounded-[32px] border-8 border-slate-900 bg-slate-900 text-white shadow-2xl">
          <div className="bg-slate-800 p-4 text-center">
            <div className="text-xs font-bold text-amber-400">{shopConfig.shopName}</div>
            <div className="text-sm font-extrabold">สถานะคิวอาหาร</div>
          </div>
          <div className="bg-emerald-500 p-6 text-center text-slate-950">
            <div className="text-xs font-black uppercase tracking-widest">พร้อมรับ / READY</div>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              {readyOrders.map((ord) => (
                <button
                  key={ord.id}
                  onClick={() => announceQueue(ord)}
                  className="rounded-2xl bg-white px-5 py-3 text-4xl font-black shadow"
                >
                  {ord.queueNumber}
                </button>
              ))}
            </div>
          </div>
          <div className="p-6 text-center">
            <div className="text-xs font-bold uppercase tracking-widest text-amber-400">
              กำลังเตรียม / PREPARING
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2.5">
              {preparingOrders.map((ord) => (
                <span
                  key={ord.id}
                  className="rounded-xl bg-slate-800 px-4 py-2 text-2xl font-bold text-slate-200"
                >
                  {ord.queueNumber}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
