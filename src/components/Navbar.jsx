import React from 'react';
import {
  Store,
  UtensilsCrossed,
  MonitorPlay,
  ShieldCheck,
  Volume2,
  VolumeX,
  Sparkles,
  Home,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { id: 'home', label: 'ภาพรวมระบบ', icon: Home },
  { id: 'merchant', label: 'ฝั่งร้านค้า', icon: Store },
  { id: 'customer', label: 'ฝั่งลูกค้า', icon: UtensilsCrossed },
  { id: 'queue', label: 'จอคิวหน้าร้าน', icon: MonitorPlay },
  { id: 'admin', label: 'แอดมินแพลตฟอร์ม', icon: ShieldCheck },
];

export default function Navbar() {
  const {
    activePortal,
    setActivePortal,
    voiceReaderEnabled,
    setVoiceReaderEnabled,
    isSpeaking,
    speak,
    stopVoice,
  } = useApp();

  const toggleVoiceReader = () => {
    const next = !voiceReaderEnabled;
    setVoiceReaderEnabled(next);
    if (next) {
      speak(
        'เปิดใช้งานโหมดเอไออ่านออกเสียงแล้วครับ ระบบพร้อมช่วยอ่านเนื้อหาทั้งฝั่งร้านค้าและฝั่งลูกค้า'
      );
    } else {
      stopVoice();
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => setActivePortal('home')}
          className="flex items-center gap-2.5 text-left transition hover:opacity-85"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-md shadow-indigo-200">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Shrent
              </span>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                Prototype
              </span>
            </div>
            <p className="text-[11px] text-slate-500">เช่าเว็บระบบจัดการร้านค้าครบวงจร</p>
          </div>
        </button>

        {/* Portal Switcher */}
        <nav className="flex flex-wrap items-center gap-1 rounded-2xl bg-slate-100 p-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePortal === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePortal(item.id);
                  if (voiceReaderEnabled) {
                    speak(`กำลังเปิดหน้า${item.label}`);
                  }
                }}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Global AI Voice Reader Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleVoiceReader}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              voiceReaderEnabled
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            title="เปิด/ปิด AI อ่านออกเสียงสำหรับผู้พิการทางสายตาและผู้สูงอายุ"
          >
            {voiceReaderEnabled ? (
              <Volume2 className={`h-4 w-4 ${isSpeaking ? 'animate-pulse text-emerald-600' : ''}`} />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
            <span className="hidden md:inline">
              {voiceReaderEnabled ? 'AI อ่านออกเสียง: เปิด' : 'AI อ่านออกเสียง'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
