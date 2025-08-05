import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import enTranslations from './locales/en.json';
import arTranslations from './locales/ar.json';

const resources = {
  en: {
    translation: enTranslations
  },
  ar: {
    translation: arTranslations
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('reprotech_locale') || localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    debug: true, // Enable debugging for now to see what's happening

    interpolation: {
      escapeValue: false // React already escapes by default
    },

    react: {
      useSuspense: false // Disable suspense mode to avoid loading issues
    },

    // Missing key handling
    saveMissing: true, // Enable saving missing keys
    missingKeyHandler: (lng, ns, key, fallbackValue) => {
      console.warn(`🔧 Missing translation: [${lng}] ${ns}:${key} - fallback: ${fallbackValue}`);
    },

    // Return key name if translation is missing instead of empty string
    returnNull: false,
    returnEmptyString: false,
    returnObjects: false,
    
    // Key separator and namespace separator
    keySeparator: '.',
    nsSeparator: ':',
    
    // Postprocessing to add missing key indicator in development
    postProcess: process.env.NODE_ENV === 'development' ? ['missingKeyMarker'] : []
  });

// Add post processor for missing keys in development
if (process.env.NODE_ENV === 'development') {
  i18n.services.postProcessor?.addPostProcessor('missingKeyMarker', {
    name: 'missingKeyMarker',
    type: 'postProcessor',
    process: (value: string, key: string[], options: any) => {
      // If the value is the same as the key, it's likely missing
      if (value === key[0]) {
        return `🔧 ${value}`;
      }
      return value;
    }
  });
}

// Update document direction based on language
i18n.on('languageChanged', (lng) => {
  const direction = lng === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.setAttribute('dir', direction);
  document.documentElement.setAttribute('lang', lng);
  
  // Update localStorage with new key
  localStorage.setItem('reprotech_locale', lng);
  
  // Keep backward compatibility
  localStorage.setItem('language', lng);
  
  console.log(`🌐 Language changed to: ${lng} (${direction})`);
});

// Set initial direction
const currentLang = i18n.language || 'en';
const currentDirection = currentLang === 'ar' ? 'rtl' : 'ltr';
document.documentElement.setAttribute('dir', currentDirection);
document.documentElement.setAttribute('lang', currentLang);

export default i18n; 