import React, { createContext, useContext, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_ADMIN_SHOPS,
  INITIAL_AI_MODERATION_ITEMS,
  INITIAL_BOOKINGS,
  INITIAL_MENU,
  INITIAL_ORDERS,
} from '../data/mockData';
import { speakThai, stopSpeaking } from '../utils/speech';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Active top-level view: 'home' | 'merchant' | 'customer' | 'queue' | 'admin'
  const [activePortal, setActivePortal] = useState('home');

  // Global AI Screen Reader / Voice Accessibility
  const [voiceReaderEnabled, setVoiceReaderEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = (text) => {
    speakThai(text, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const stopVoice = () => {
    stopSpeaking();
    setIsSpeaking(false);
  };

  // Merchant shop configuration (editable in Onboarding Wizard)
  const [shopConfig, setShopConfig] = useState({
    shopName: 'ริมน้ำ บิสโทร & แอคทิวิตี้',
    category: 'ร้านอาหารริมน้ำ + กิจกรรมกลางแจ้ง',
    phone: '02-889-4567',
    address: '99/8 ถนนริมแม่น้ำเจ้าพระยา อำเภอปากเกร็ด จ.นนทบุรี',
    mapPin: { lat: 13.9125, lng: 100.4981, x: 58, y: 44 },
    templateId: 'resort-activity',
    isSolo: false,
    selectedRoles: ['waiter', 'counter', 'chef', 'owner'],
    paymentCollector: 'counter', // 'waiter' | 'counter'
    orderTaker: 'waiter', // 'waiter' | 'counter'
    soloFunctions: ['solo-order-lock', 'solo-booking', 'solo-payment', 'solo-inventory'],
    enableQueueDisplay: true,
    queueDisplayLayout: 'chatramue-classic',
    enableActivities: true,
    basePrice: 690,
    queueAddonPrice: 299,
    onboardingCompleted: false,
  });

  // Live operational data shared between Merchant, Customer, Queue Display
  const [menu] = useState(INITIAL_MENU);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [activityBookings, setActivityBookings] = useState([
    {
      id: 'AB-01',
      code: 'ACT-701',
      activityName: 'ยิงธนูกลางแจ้ง (Archery Range)',
      slotTime: '15:00',
      players: 2,
      tableNumber: 'T-05',
      total: 500,
      status: 'confirmed',
    },
  ]);

  // Admin data
  const [adminShops, setAdminShops] = useState(INITIAL_ADMIN_SHOPS);
  const [moderationItems, setModerationItems] = useState(INITIAL_AI_MODERATION_ITEMS);

  // Actions
  const addOrder = ({ tableNumber, customerName, items, total }) => {
    const nextNum = orders.length + 1;
    const queueNumber = `A${String(nextNum).padStart(2, '0')}`;
    const newOrder = {
      id: `ORD-${100 + nextNum}`,
      queueNumber,
      tableNumber,
      customerName,
      items,
      total,
      status: 'pending',
      paymentStatus: 'unpaid',
      updatedBy: 'ระบบรับออเดอร์',
      createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderStatus = (orderId, status, updatedBy = 'เคาท์เตอร์') => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status, updatedBy } : o))
    );
  };

  const markOrderPaid = (orderId, updatedBy) => {
    const collectorLabel =
      updatedBy || (shopConfig.paymentCollector === 'waiter' ? 'พนักงานเสิร์ฟ' : 'เคาท์เตอร์');
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, paymentStatus: 'paid', updatedBy: collectorLabel } : o
      )
    );
  };

  const addBooking = ({ customerName, phone, guests, date, time, note }) => {
    const nextNum = 16 + bookings.length;
    const newBooking = {
      id: `BK-${Date.now()}`,
      queueCode: `B-0${nextNum}`,
      customerName,
      phone,
      guests,
      date,
      time,
      note,
      status: 'waiting',
      assignedTable: null,
    };
    setBookings((prev) => [newBooking, ...prev]);
    return newBooking;
  };

  const assignTableToBooking = (bookingId, tableNumber) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, assignedTable: tableNumber, status: 'seated' } : b
      )
    );
  };

  const bookActivity = ({ activityId, slotTime, players, tableNumber }) => {
    const act = activities.find((a) => a.id === activityId);
    if (!act) return null;

    setActivities((prev) =>
      prev.map((a) =>
        a.id === activityId
          ? {
              ...a,
              slots: a.slots.map((s) =>
                s.time === slotTime
                  ? { ...s, remaining: Math.max(0, s.remaining - players) }
                  : s
              ),
            }
          : a
      )
    );

    const newBooking = {
      id: `AB-${Date.now()}`,
      code: `ACT-${700 + activityBookings.length + 1}`,
      activityName: act.name,
      slotTime,
      players,
      tableNumber: tableNumber || 'Walk-in',
      total: act.price * players,
      status: 'confirmed',
    };
    setActivityBookings((prev) => [newBooking, ...prev]);
    return newBooking;
  };

  const updateShopVerification = (shopId, verified) => {
    setAdminShops((prev) =>
      prev.map((s) =>
        s.id === shopId
          ? { ...s, idCardVerified: verified, status: verified ? 'active' : 'pending_review' }
          : s
      )
    );
  };

  const updateShopPayment = (shopId, paymentStatus) => {
    setAdminShops((prev) =>
      prev.map((s) =>
        s.id === shopId
          ? {
              ...s,
              paymentStatus,
              lastPaidDate: paymentStatus === 'paid' ? 'วันนี้ (ยืนยันแล้ว)' : s.lastPaidDate,
            }
          : s
      )
    );
  };

  const updateModerationStatus = (modId, status) => {
    setModerationItems((prev) =>
      prev.map((m) => (m.id === modId ? { ...m, status } : m))
    );
  };

  return (
    <AppContext.Provider
      value={{
        activePortal,
        setActivePortal,
        voiceReaderEnabled,
        setVoiceReaderEnabled,
        isSpeaking,
        speak,
        stopVoice,
        shopConfig,
        setShopConfig,
        menu,
        activities,
        orders,
        addOrder,
        updateOrderStatus,
        markOrderPaid,
        bookings,
        addBooking,
        assignTableToBooking,
        activityBookings,
        bookActivity,
        adminShops,
        updateShopVerification,
        updateShopPayment,
        moderationItems,
        updateModerationStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
