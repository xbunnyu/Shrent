import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Store,
  Bot,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Ban,
  RefreshCw,
  IdCard,
  MapPin,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AdminPortal() {
  const {
    adminShops,
    updateShopVerification,
    updateShopPayment,
    moderationItems,
    updateModerationStatus,
  } = useApp();

  const [tab, setTab] = useState('shops'); // 'shops' | 'ai-mod' | 'finance'
  const [scanningId, setScanningId] = useState(null);

  const totalRevenue = adminShops.reduce((s, sh) => s + sh.monthlyRevenue, 0);
  const totalExpense = adminShops.reduce((s, sh) => s + sh.monthlyExpense, 0);
  const flaggedCount = moderationItems.filter((m) => m.status === 'flagged').length;

  const triggerRescan = (id) => {
    setScanningId(id);
    setTimeout(() => setScanningId(null), 900);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Admin Header Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>ร้านค้าทั้งหมดในระบบ</span>
            <Store className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">{adminShops.length} ร้าน</div>
          <div className="mt-1 text-xs text-emerald-600">
            ยืนยันบัตรประชาชนแล้ว {adminShops.filter((s) => s.idCardVerified).length} ร้าน
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>AI ตรวจพบเมนูต้องสงสัย</span>
            <Bot className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-rose-600">{flaggedCount} รายการ</div>
          <div className="mt-1 text-xs text-slate-500">ตรวจรูปภาพ ชื่อ และรายละเอียดอัตโนมัติ</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>รายรับรวมทุกร้าน (เดือนนี้)</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-700">
            ฿{totalRevenue.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            รายจ่ายรวม ฿{totalExpense.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>ยอดค่าเช่าแพ็กเกจ/เดือน</span>
            <CreditCard className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            ฿{adminShops.reduce((s, sh) => s + sh.monthlyFee, 0).toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-amber-700">
            รอตรวจ/ค้างชำระ {adminShops.filter((s) => s.paymentStatus !== 'paid').length} ร้าน
          </div>
        </div>
      </div>

      {/* Admin Sub-tabs */}
      <div className="mt-6 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {[
          { id: 'shops', label: '1. จัดการร้านค้า & บัตรประชาชน (KYC) + ชำระแพ็กเกจ', icon: ShieldCheck },
          { id: 'ai-mod', label: `2. AI ตรวจสินค้าผิดกฎหมาย (${flaggedCount})`, icon: Bot },
          { id: 'finance', label: '3. ตรวจสอบรายรับ-รายจ่ายแต่ละร้าน', icon: TrendingUp },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                tab === t.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SHOPS, KYC ID CARD & PACKAGE PAYMENT */}
      {tab === 'shops' && (
        <div className="mt-6 space-y-4">
          {adminShops.map((shop) => (
            <div
              key={shop.id}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-extrabold text-slate-900">{shop.name}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        shop.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : shop.status === 'flagged'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {shop.status === 'active'
                        ? 'เปิดใช้งานปกติ'
                        : shop.status === 'flagged'
                        ? 'พบแจ้งเตือน'
                        : 'รอตรวจสอบ KYC'}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <IdCard className="h-3.5 w-3.5 text-indigo-500" />
                      ผู้เปิดร้าน: <strong>{shop.ownerName}</strong> (บัตร ปชช.:{' '}
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">
                        {shop.idCardMasked}
                      </code>
                      )
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-rose-500" /> {shop.location}
                    </span>
                  </div>
                </div>

                {/* Package & Payment Badge */}
                <div className="rounded-2xl bg-slate-50 px-4 py-2.5 text-right">
                  <div className="text-xs font-bold text-slate-500">{shop.packageName}</div>
                  <div className="text-base font-black text-indigo-700">
                    ฿{shop.monthlyFee.toLocaleString()} / เดือน
                  </div>
                  <div className="text-[11px] text-slate-500">ล่าสุด: {shop.lastPaidDate}</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  {shop.idCardVerified ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" /> ยืนยันบัตรประชาชนแล้ว
                    </span>
                  ) : (
                    <button
                      onClick={() => updateShopVerification(shop.id, true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      <IdCard className="h-4 w-4" /> ตรวจและอนุมัติบัตรประชาชน
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {shop.paymentStatus === 'paid' ? (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">
                      ✓ ชำระค่าแพ็กเกจแล้ว
                    </span>
                  ) : (
                    <button
                      onClick={() => updateShopPayment(shop.id, 'paid')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CreditCard className="h-4 w-4" /> ยืนยันการชำระแพ็กเกจ
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: AI ILLEGAL PRODUCT / MENU MODERATION */}
      {tab === 'ai-mod' && (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs text-indigo-900">
            <strong>ระบบ AI Guard:</strong> ตรวจสอบรูปภาพเมนู (Vision), ชื่อเมนู และรายละเอียดเมนูของทุกร้านอัตโนมัติ เพื่อป้องกันสินค้าผิดกฎหมายหรือสินค้าต้องห้ามบนแพลตฟอร์ม
          </div>

          <div className="grid gap-4">
            {moderationItems.map((item) => {
              const isScanning = scanningId === item.id;
              return (
                <motion.div
                  layout
                  key={item.id}
                  className={`rounded-3xl border-2 bg-white p-5 shadow-sm ${
                    item.status === 'suspended'
                      ? 'border-rose-300 bg-rose-50/30'
                      : item.status === 'approved'
                      ? 'border-emerald-200'
                      : 'border-amber-300'
                  }`}
                >
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <img
                      src={item.image}
                      alt={item.menuName}
                      className="h-32 w-full shrink-0 rounded-2xl object-cover sm:w-36"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-slate-500">
                            ร้าน: {item.shopName}
                          </span>
                          <h3 className="text-base font-extrabold text-slate-900">
                            {item.menuName}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-black ${
                              item.riskLevel === 'high'
                                ? 'bg-rose-600 text-white'
                                : item.riskLevel === 'medium'
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            AI Risk Score: {item.riskScore}%
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                            {item.status === 'approved'
                              ? 'อนุมัติแล้ว'
                              : item.status === 'suspended'
                              ? 'ระงับเมนูแล้ว'
                              : 'รอแอดมินตัดสินใจ'}
                          </span>
                        </div>
                      </div>

                      <p className="mt-1.5 text-xs text-slate-600">
                        รายละเอียดเมนู: "{item.menuDesc}"
                      </p>

                      <div className="mt-3 rounded-2xl bg-slate-50 p-3">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                          ผลการวิเคราะห์จาก AI (รูปภาพ + ข้อความ):
                        </div>
                        <ul className="mt-1.5 space-y-1">
                          {item.aiFindings.map((f, idx) => (
                            <li key={idx} className="text-xs text-slate-700">
                              • {f}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          onClick={() => triggerRescan(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${isScanning ? 'animate-spin text-indigo-600' : ''}`}
                          />
                          {isScanning ? 'AI กำลังสแกนใหม่...' : 'ให้ AI สแกนใหม่'}
                        </button>
                        <button
                          onClick={() => updateModerationStatus(item.id, 'approved')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> อนุมัติ (ปลอดภัย)
                        </button>
                        <button
                          onClick={() => updateModerationStatus(item.id, 'suspended')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                        >
                          <Ban className="h-3.5 w-3.5" /> ระงับเมนู & แจ้งเตือนร้าน
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: SHOP REVENUE & EXPENSE MONITORING */}
      {tab === 'finance' && (
        <div className="mt-6 space-y-4">
          {adminShops.map((shop) => {
            const netProfit = shop.monthlyRevenue - shop.monthlyExpense;
            const expenseRatio = Math.round((shop.monthlyExpense / shop.monthlyRevenue) * 100);
            return (
              <div
                key={shop.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{shop.name}</h3>
                    <div className="text-xs text-slate-500">
                      เจ้าของ: {shop.ownerName} • {shop.packageName}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 text-right">
                    <div>
                      <div className="text-xs text-slate-500">รายรับเดือนนี้</div>
                      <div className="text-lg font-black text-emerald-600">
                        ฿{shop.monthlyRevenue.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">รายจ่ายเดือนนี้</div>
                      <div className="text-lg font-black text-rose-600">
                        ฿{shop.monthlyExpense.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">กำไรสุทธิ</div>
                      <div className="text-lg font-black text-indigo-700">
                        ฿{netProfit.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Visual Progress Bar */}
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-[11px] font-bold text-slate-500">
                    <span>สัดส่วนรายจ่ายต่อรายรับ ({expenseRatio}%)</span>
                    <span>กำไรคงเหลือ ({100 - expenseRatio}%)</span>
                  </div>
                  <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-emerald-100">
                    <div
                      className="h-full bg-rose-500 transition-all"
                      style={{ width: `${expenseRatio}%` }}
                    />
                    <div
                      className="h-full bg-emerald-500 transition-all"
                      style={{ width: `${100 - expenseRatio}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
