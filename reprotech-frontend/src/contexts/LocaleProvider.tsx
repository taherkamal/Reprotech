import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

// Supported locales
export type Locale = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

// Language metadata
export interface LanguageInfo {
  code: Locale;
  name: string;
  nativeName: string;
  flag: string;
  direction: Direction;
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    direction: 'ltr'
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇸🇦',
    direction: 'rtl'
  }
];

// Auto-translation API interface
interface TranslationAPI {
  translate: (text: string, fromLang: Locale, toLang: Locale) => Promise<string>;
  detectLanguage: (text: string) => Promise<Locale>;
}

// Mock translation service (replace with real API like Google Translate)
const mockTranslationAPI: TranslationAPI = {
  translate: async (text: string, fromLang: Locale, toLang: Locale): Promise<string> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock translations for common terms
    const mockTranslations: Record<string, Record<Locale, string>> = {
      'hello': { en: 'hello', ar: 'مرحبا' },
      'welcome': { en: 'welcome', ar: 'أهلا وسهلا' },
      'save': { en: 'save', ar: 'حفظ' },
      'cancel': { en: 'cancel', ar: 'إلغاء' },
      'submit': { en: 'submit', ar: 'إرسال' },
      'edit': { en: 'edit', ar: 'تعديل' },
      'delete': { en: 'delete', ar: 'حذف' },
      'create': { en: 'create', ar: 'إنشاء' },
      'search': { en: 'search', ar: 'بحث' },
      'filter': { en: 'filter', ar: 'تصفية' },
      'export': { en: 'export', ar: 'تصدير' },
      'import': { en: 'import', ar: 'استيراد' },
      'loading': { en: 'loading', ar: 'جاري التحميل' },
      'error': { en: 'error', ar: 'خطأ' },
      'success': { en: 'success', ar: 'نجح' },
      'warning': { en: 'warning', ar: 'تحذير' },
      'name': { en: 'name', ar: 'الاسم' },
      'email': { en: 'email', ar: 'البريد الإلكتروني' },
      'password': { en: 'password', ar: 'كلمة المرور' },
      'phone': { en: 'phone', ar: 'الهاتف' },
      'address': { en: 'address', ar: 'العنوان' },
      'date': { en: 'date', ar: 'التاريخ' },
      'time': { en: 'time', ar: 'الوقت' },
      'status': { en: 'status', ar: 'الحالة' },
      'type': { en: 'type', ar: 'النوع' },
      'category': { en: 'category', ar: 'الفئة' },
      'description': { en: 'description', ar: 'الوصف' },
      'settings': { en: 'settings', ar: 'الإعدادات' },
      'profile': { en: 'profile', ar: 'الملف الشخصي' },
      'preferences': { en: 'preferences', ar: 'التفضيلات' },
      'notifications': { en: 'notifications', ar: 'الإشعارات' },
      'dashboard': { en: 'dashboard', ar: 'لوحة التحكم' },
      'reports': { en: 'reports', ar: 'التقارير' },
      'analytics': { en: 'analytics', ar: 'التحليلات' },
      'media': { en: 'media', ar: 'الوسائط' },
      'batch': { en: 'batch', ar: 'دفعة' },
      'quality': { en: 'quality', ar: 'الجودة' },
      'volume': { en: 'volume', ar: 'الحجم' },
      'expiry': { en: 'expiry', ar: 'انتهاء الصلاحية' }
    };

    const lowerText = text.toLowerCase().trim();
    
    // Check if we have a mock translation
    if (mockTranslations[lowerText]) {
      return mockTranslations[lowerText][toLang];
    }
    
    // For longer texts, return a placeholder translation
    if (fromLang === 'en' && toLang === 'ar') {
      return `[AR] ${text}`;
    } else if (fromLang === 'ar' && toLang === 'en') {
      return `[EN] ${text}`;
    }
    
    return text; // Return original if same language
  },

  detectLanguage: async (text: string): Promise<Locale> => {
    // Simple language detection based on character patterns
    const arabicPattern = /[\u0600-\u06FF]/;
    return arabicPattern.test(text) ? 'ar' : 'en';
  }
};

// Locale Context interface
interface LocaleContextType {
  locale: Locale;
  direction: Direction;
  setLocale: (locale: Locale) => void;
  languageInfo: LanguageInfo;
  supportedLanguages: LanguageInfo[];
  
  // Auto-translation functions
  translateText: (text: string, toLang?: Locale) => Promise<string>;
  autoTranslateInput: (text: string) => Promise<string>;
  detectInputLanguage: (text: string) => Promise<Locale>;
  
  // Missing key tracking
  missingKeys: Set<string>;
  logMissingKey: (key: string) => void;
  getMissingKeysReport: () => string[];
  clearMissingKeys: () => void;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

interface LocaleProviderProps {
  children: ReactNode;
}

export const LocaleProvider: React.FC<LocaleProviderProps> = ({ children }) => {
  const { i18n } = useTranslation();
  const [locale, setLocaleState] = useState<Locale>(() => {
    // Get from localStorage or default to 'en'
    const saved = localStorage.getItem('reprotech_locale');
    return (saved as Locale) || 'en';
  });
  
  const [missingKeys, setMissingKeys] = useState<Set<string>>(new Set());

  // Get current language info
  const languageInfo = SUPPORTED_LANGUAGES.find(lang => lang.code === locale)!;
  const direction = languageInfo.direction;

  // Set locale function
  const setLocale = async (newLocale: Locale) => {
    try {
      // Update i18next language
      await i18n.changeLanguage(newLocale);
      
      // Update state
      setLocaleState(newLocale);
      
      // Save to localStorage
      localStorage.setItem('reprotech_locale', newLocale);
      
      // Update document direction
      const newDirection = SUPPORTED_LANGUAGES.find(lang => lang.code === newLocale)?.direction || 'ltr';
      document.documentElement.setAttribute('dir', newDirection);
      document.documentElement.setAttribute('lang', newLocale);
      
      // Update body class for styling
      document.body.className = document.body.className.replace(/\b(rtl|ltr)\b/g, '');
      document.body.classList.add(newDirection);
      
      console.log(`🌐 Locale changed to: ${newLocale} (${newDirection})`);
    } catch (error) {
      console.error('Error changing locale:', error);
    }
  };

  // Auto-translation functions
  const translateText = async (text: string, toLang?: Locale): Promise<string> => {
    if (!text.trim()) return text;
    
    const targetLang = toLang || (locale === 'en' ? 'ar' : 'en');
    const sourceLang = await mockTranslationAPI.detectLanguage(text);
    
    if (sourceLang === targetLang) return text;
    
    try {
      return await mockTranslationAPI.translate(text, sourceLang, targetLang);
    } catch (error) {
      console.error('Translation error:', error);
      return text;
    }
  };

  const autoTranslateInput = async (text: string): Promise<string> => {
    return translateText(text, locale);
  };

  const detectInputLanguage = async (text: string): Promise<Locale> => {
    return mockTranslationAPI.detectLanguage(text);
  };

  // Missing key tracking
  const logMissingKey = (key: string) => {
    setMissingKeys(prev => new Set([...prev, key]));
    console.warn(`🔧 Missing translation key: ${key}`);
  };

  const getMissingKeysReport = (): string[] => {
    return Array.from(missingKeys).sort();
  };

  const clearMissingKeys = () => {
    setMissingKeys(new Set());
  };

  // Initialize direction and language on mount
  useEffect(() => {
    const initializeLocale = async () => {
      // Set initial direction
      document.documentElement.setAttribute('dir', direction);
      document.documentElement.setAttribute('lang', locale);
      
      // Update body class
      document.body.className = document.body.className.replace(/\b(rtl|ltr)\b/g, '');
      document.body.classList.add(direction);
      
      // Ensure i18next is in sync
      if (i18n.language !== locale) {
        await i18n.changeLanguage(locale);
      }
    };

    initializeLocale();
  }, [locale, direction, i18n]);

  // Listen for missing translation keys
  useEffect(() => {
    const handleMissingKey = (lng: string, namespace: string, key: string) => {
      logMissingKey(`${namespace}:${key}`);
    };

    i18n.on('missingKey', handleMissingKey);
    
    return () => {
      i18n.off('missingKey', handleMissingKey);
    };
  }, [i18n]);

  const contextValue: LocaleContextType = {
    locale,
    direction,
    setLocale,
    languageInfo,
    supportedLanguages: SUPPORTED_LANGUAGES,
    translateText,
    autoTranslateInput,
    detectInputLanguage,
    missingKeys,
    logMissingKey,
    getMissingKeysReport,
    clearMissingKeys
  };

  return (
    <LocaleContext.Provider value={contextValue}>
      {children}
    </LocaleContext.Provider>
  );
};

// Custom hook to use locale context
export const useLocale = (): LocaleContextType => {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}; 