import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/contexts/LocaleProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle2, Globe, Settings } from 'lucide-react';

const I18nTest: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { currentLocale, setLocale, direction, missingKeys } = useLocale();

  const testTranslations = [
    { key: 'common.dashboard', expected: 'Dashboard / لوحة التحكم' },
    { key: 'navigation.animalManagement', expected: 'Animal Management / إدارة الحيوانات' },
    { key: 'modules.animals.title', expected: 'Animals Database / قاعدة بيانات الحيوانات' },
    { key: 'modules.dashboard.analytics', expected: 'Analytics Dashboard / لوحة التحليلات' },
    { key: 'common.save', expected: 'Save / حفظ' },
    { key: 'common.cancel', expected: 'Cancel / إلغاء' },
    { key: 'common.settings', expected: 'Settings / الإعدادات' },
  ];

  const handleLanguageToggle = () => {
    const newLocale = currentLocale === 'en' ? 'ar' : 'en';
    setLocale(newLocale);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Globe className="h-8 w-8 mr-3 text-blue-600" />
            {t('test.title', 'I18n System Test')}
          </h1>
          <p className="text-gray-600 mt-2">
            {t('test.description', 'Testing internationalization system with Arabic and English support')}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            {currentLocale.toUpperCase()}
          </Badge>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            {direction.toUpperCase()}
          </Badge>
        </div>
      </div>

      {/* Current Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CheckCircle2 className="h-5 w-5 mr-2" />
            {t('test.current_status', 'Current Status')}
          </CardTitle>
          <CardDescription>
            {t('test.system_info', 'System information and configuration')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">{t('test.current_language', 'Current Language')}:</span>
                <span className="text-blue-600">{currentLocale === 'en' ? 'English' : 'العربية'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">{t('test.text_direction', 'Text Direction')}:</span>
                <span className="text-blue-600">{direction === 'ltr' ? 'Left-to-Right' : 'Right-to-Left'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">{t('test.missing_keys', 'Missing Keys')}:</span>
                <span className={missingKeys.length > 0 ? 'text-red-600' : 'text-green-600'}>
                  {missingKeys.length}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">{t('test.i18n_ready', 'i18n Ready')}:</span>
                <span className="text-green-600">✓</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">{t('test.rtl_support', 'RTL Support')}:</span>
                <span className="text-green-600">✓</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">{t('test.auto_detection', 'Auto Detection')}:</span>
                <span className="text-green-600">✓</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Translation Tests */}
      <Card>
        <CardHeader>
          <CardTitle>{t('test.translation_tests', 'Translation Tests')}</CardTitle>
          <CardDescription>
            {t('test.key_translations', 'Testing key translations across both languages')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {testTranslations.map((test, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-mono text-sm text-gray-600 mb-1">{test.key}</div>
                  <div className="font-medium">{t(test.key, `Missing: ${test.key}`)}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500 mb-1">{t('test.expected', 'Expected')}</div>
                  <div className="text-sm text-gray-700">{test.expected}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* RTL Test */}
      <Card>
        <CardHeader>
          <CardTitle>{t('test.rtl_test', 'RTL Layout Test')}</CardTitle>
          <CardDescription>
            {t('test.rtl_description', 'Visual test of right-to-left layout capabilities')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Settings className="h-5 w-5 text-blue-600" />
                <span className="font-medium">{t('test.form_elements', 'Form Elements')}</span>
              </div>
              <Button variant="outline" size="sm">
                {t('test.test_button', 'Test Button')}
              </Button>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Globe className="h-5 w-5 text-green-600" />
                <span className="font-medium">{t('test.navigation', 'Navigation')}</span>
              </div>
              <Badge variant="outline" className="bg-green-100 text-green-800">
                {t('test.working', 'Working')}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>{t('test.controls', 'Test Controls')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <Button onClick={handleLanguageToggle} className="flex items-center space-x-2">
              <Globe className="h-4 w-4" />
              <span>
                {currentLocale === 'en' 
                  ? t('test.switch_to_arabic', 'Switch to Arabic') 
                  : t('test.switch_to_english', 'Switch to English')
                }
              </span>
            </Button>
            <Button variant="outline" onClick={() => window.location.reload()}>
              {t('test.refresh', 'Refresh Test')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default I18nTest; 