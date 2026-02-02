import React, { createContext, useContext, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Language = 'en' | 'krio';

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const translations = {
    en: {
        'welcome': 'Welcome back,',
        'marketplace': 'Marketplace',
        'weather': 'Weather',
        'community': 'Community',
        'invest': 'Invest',
        'profile': 'Profile',
        'orders': 'My Orders',
        'logistics': 'Logistics',
        'inputs': 'Agri-Store',
        'records': 'Farm Records',
        'yield_forecast': 'Yield Forecast',
        'profit_loss': 'Profit/Loss',
        'risk_score': 'Risk Score',
        'upgrade_pro': 'Upgrade to Pro',
        'view_all': 'View All',
        'search_placeholder': 'Search seeds, tools, crops...',
    },
    krio: {
        'welcome': 'Kushe,',
        'marketplace': 'Makit Ples',
        'weather': 'Weda',
        'community': 'Komunity',
        'invest': 'Invɛst',
        'profile': 'Profail',
        'orders': 'Mi Oda Dɛn',
        'logistics': 'Transpot',
        'inputs': 'Agri-Stɔ',
        'records': 'Fam Buk',
        'yield_forecast': 'Aw Di Fam Go Du',
        'profit_loss': 'Gɛn / Lɔs',
        'risk_score': 'Risk Sko',
        'upgrade_pro': 'Go Pro',
        'view_all': 'Luk Ɔl',
        'search_placeholder': 'Fain sid, tul en krop...',
    }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguageState] = useState<Language>('en');

    const setLanguage = async (lang: Language) => {
        setLanguageState(lang);
        await AsyncStorage.setItem('agri_app_language', lang);
    };

    const t = (key: string) => {
        return translations[language][key as keyof typeof translations['en']] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
