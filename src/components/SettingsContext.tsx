'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SystemSettings } from '@/lib/types';

const FALLBACK_SETTINGS: SystemSettings = {
  store_name_en: 'AREEQ Perfumes',
  store_name_ar: 'عريق للعطور',
  instapay_accounts: [
    {
      title: 'حساب إنستا باي الرئيسي — Main InstaPay',
      address: 'areeqperfumes@instapay',
      holderName: 'Areeq Perfumes',
    },
  ],
  vodafone_cash_numbers: [
    {
      title: 'محفظة فودافون كاش — Vodafone Cash',
      number: '01000000000',
      holderName: 'Areeq Perfumes',
    },
  ],
  cod_enabled: true,
  shipping_fee: 75,
  free_shipping_threshold: 2500,
  support_phone: '+20 100 000 0000',
  support_whatsapp: '+201000000000',
  facebook_url: 'https://www.facebook.com/profile.php?id=61597046707631',
  instagram_url: 'https://www.instagram.com/areeq__perfumes?jplx=cGJ0dHJtaHM4Njkw',
  store_address_en: 'Cairo, Egypt',
  store_address_ar: 'القاهرة، مصر',
  announcement_en: 'Complimentary delivery across Egypt on orders above 2,500 EGP',
  announcement_ar: 'توصيل مجاني لجميع المحافظات للطلبات فوق 2,500 جنيه',
};

interface SettingsContextValue {
  settings: SystemSettings;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: FALLBACK_SETTINGS,
  refreshSettings: async () => {},
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SystemSettings>(FALLBACK_SETTINGS);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
      }
    } catch {
      // keep fallback
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
