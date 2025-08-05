import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Check, Languages, RefreshCw } from 'lucide-react';
import { useLocale } from '@/contexts/LocaleProvider';
import { Button } from './Button';
import { useNotifications } from '@/components/notifications/NotificationProvider';

interface EnhancedLanguageToggleProps {
  variant?: 'icon' | 'dropdown' | 'full';
  className?: string;
  showTranslationFeatures?: boolean;
}

export const EnhancedLanguageToggle: React.FC<EnhancedLanguageToggleProps> = ({ 
  variant = 'dropdown',
  className = '',
  showTranslationFeatures = false
}) => {
  const { t } = useTranslation();
  const { 
    locale, 
    direction, 
    setLocale, 
    languageInfo, 
    supportedLanguages,
    translateText,
    getMissingKeysReport 
  } = useLocale();
  const { showInfo, showSuccess } = useNotifications();
  
  const [isOpen, setIsOpen] = useState(false);
  const [testText, setTestText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  const handleLanguageChange = async (newLocale: string) => {
    try {
      await setLocale(newLocale as 'en' | 'ar');
      setIsOpen(false);
      
      showSuccess(
        t('settings.preferences.languageChanged'),
        {
          title: `${t('common.language')}: ${supportedLanguages.find(l => l.code === newLocale)?.nativeName}`,
          autoClose: 3000
        }
      );
    } catch (error) {
      console.error('Failed to change language:', error);
    }
  };

  const handleTestTranslation = async () => {
    if (!testText.trim()) return;
    
    setIsTranslating(true);
    try {
      const result = await translateText(testText);
      setTranslatedText(result);
    } catch (error) {
      console.error('Translation failed:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  const showMissingKeysReport = () => {
    const missingKeys = getMissingKeysReport();
    showInfo(
      missingKeys.length > 0 
        ? `Found ${missingKeys.length} missing keys:\n${missingKeys.slice(0, 5).join(', ')}${missingKeys.length > 5 ? '...' : ''}`
        : 'No missing translation keys found!',
      {
        title: 'i18n Health Check',
        autoClose: 8000
      }
    );
  };

  if (variant === 'icon') {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleLanguageChange(locale === 'en' ? 'ar' : 'en')}
        className={`relative ${className}`}
        title={t('settings.preferences.switchLanguage')}
      >
        <Globe className="h-4 w-4" />
        <span className="absolute -bottom-1 -right-1 text-xs">
          {languageInfo.flag}
        </span>
      </Button>
    );
  }

  if (variant === 'full') {
    return (
      <div className={`space-y-4 ${className}`}>
        {/* Language Selector */}
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-700">
            {t('settings.preferences.selectLanguage')}
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {supportedLanguages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`p-3 border-2 rounded-lg flex items-center justify-between transition-colors ${
                  locale === lang.code
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center">
                  <span className="text-lg mr-2">{lang.flag}</span>
                  <div className="text-left">
                    <div className="text-sm font-medium">{lang.nativeName}</div>
                    <div className="text-xs text-gray-500">{lang.name}</div>
                  </div>
                </div>
                {locale === lang.code && (
                  <Check className="h-4 w-4 text-blue-600" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Current Status */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-700">
                {t('settings.preferences.currentLanguage')}
              </div>
              <div className="text-xs text-gray-500">
                {languageInfo.nativeName} ({direction.toUpperCase()})
              </div>
            </div>
            <div className="text-xl">{languageInfo.flag}</div>
          </div>
        </div>

        {/* Translation Testing (Development only) */}
        {showTranslationFeatures && process.env.NODE_ENV === 'development' && (
          <div className="border-t pt-4 space-y-3">
            <h4 className="text-sm font-medium text-gray-700">
              🧪 Translation Testing
            </h4>
            
            <div className="space-y-2">
              <input
                type="text"
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
                placeholder="Enter text to translate..."
                className="w-full p-2 border border-gray-300 rounded-lg text-sm"
              />
              
              <Button
                onClick={handleTestTranslation}
                disabled={!testText.trim() || isTranslating}
                size="sm"
                className="w-full"
              >
                {isTranslating ? (
                  <>
                    <RefreshCw className="h-3 w-3 mr-2 animate-spin" />
                    Translating...
                  </>
                ) : (
                  <>
                    <Languages className="h-3 w-3 mr-2" />
                    Translate to {locale === 'en' ? 'Arabic' : 'English'}
                  </>
                )}
              </Button>
              
              {translatedText && (
                <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                  <div className="font-medium text-blue-800">Translation:</div>
                  <div className="text-blue-700" dir={locale === 'en' ? 'rtl' : 'ltr'}>
                    {translatedText}
                  </div>
                </div>
              )}
            </div>

            <Button
              onClick={showMissingKeysReport}
              variant="outline"
              size="sm"
              className="w-full"
            >
              Check Missing Keys
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Default dropdown variant
  return (
    <div className={`relative ${className}`}>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
        title={t('settings.preferences.openLanguageMenu')}
      >
        <Globe className="h-4 w-4" />
        <span className="absolute -top-1 -right-1 text-xs">
          {languageInfo.flag}
        </span>
      </Button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
            <div className="p-3">
              <div className="text-sm font-medium text-gray-900 mb-3">
                {t('settings.preferences.selectLanguage')}
              </div>
              
              <div className="space-y-2">
                {supportedLanguages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`w-full p-2 rounded-lg flex items-center justify-between transition-colors ${
                      locale === lang.code
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="text-lg mr-3">{lang.flag}</span>
                      <div className="text-left">
                        <div className="text-sm font-medium">{lang.nativeName}</div>
                        <div className="text-xs text-gray-500">{lang.name}</div>
                      </div>
                    </div>
                    {locale === lang.code && (
                      <Check className="h-4 w-4 text-blue-600" />
                    )}
                  </button>
                ))}
              </div>

              {/* Current Direction Info */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="text-xs text-gray-500 text-center">
                  {t('common.direction')}: {direction.toUpperCase()} • {languageInfo.nativeName}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default EnhancedLanguageToggle; 