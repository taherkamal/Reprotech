import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Globe, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  Download,
  Upload,
  Settings,
  BarChart,
  Languages,
  Clock
} from 'lucide-react';
import { useLocale } from '@/contexts/LocaleProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useNotifications } from '@/components/notifications/NotificationProvider';

// Translation analysis interface
interface TranslationAnalysis {
  totalKeys: number;
  translatedKeys: number;
  missingKeys: string[];
  percentageComplete: number;
  lastUpdated: string;
}

interface LanguageAnalysis {
  [key: string]: TranslationAnalysis;
}

interface I18nHealthReport {
  overallHealth: number;
  languages: LanguageAnalysis;
  rtlSupport: boolean;
  fallbackWorking: boolean;
  missingKeyCount: number;
  recommendations: string[];
}

export const I18nHealthChecker: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { 
    locale, 
    supportedLanguages, 
    getMissingKeysReport, 
    clearMissingKeys,
    translateText 
  } = useLocale();
  const { showSuccess, showInfo, showWarning } = useNotifications();

  const [healthReport, setHealthReport] = useState<I18nHealthReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [autoTranslateText, setAutoTranslateText] = useState('');
  const [translatedResult, setTranslatedResult] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  // Analyze translation completeness
  const analyzeTranslations = async () => {
    setIsAnalyzing(true);
    
    try {
      // Get all translation resources
      const enResources = i18n.getResourceBundle('en', 'translation') || {};
      const arResources = i18n.getResourceBundle('ar', 'translation') || {};
      
      // Flatten nested objects to get all keys
      const flattenObject = (obj: any, prefix = ''): string[] => {
        let keys: string[] = [];
        for (const key in obj) {
          if (typeof obj[key] === 'object' && obj[key] !== null) {
            keys = keys.concat(flattenObject(obj[key], prefix + key + '.'));
          } else {
            keys.push(prefix + key);
          }
        }
        return keys;
      };

      const enKeys = flattenObject(enResources);
      const arKeys = flattenObject(arResources);
      const allKeys = Array.from(new Set([...enKeys, ...arKeys]));

      // Analyze each language
      const languageAnalysis: LanguageAnalysis = {};
      
      for (const lang of supportedLanguages) {
        const resources = i18n.getResourceBundle(lang.code, 'translation') || {};
        const langKeys = flattenObject(resources);
        const missingKeys = allKeys.filter(key => !langKeys.includes(key));
        
        languageAnalysis[lang.code] = {
          totalKeys: allKeys.length,
          translatedKeys: langKeys.length,
          missingKeys,
          percentageComplete: allKeys.length > 0 ? (langKeys.length / allKeys.length) * 100 : 0,
          lastUpdated: new Date().toISOString()
        };
      }

      // Test RTL support
      const rtlSupport = document.documentElement.getAttribute('dir') === 'rtl' || 
                        document.documentElement.getAttribute('dir') === 'ltr';

      // Test fallback
      const fallbackWorking = i18n.options.fallbackLng === 'en';

      // Get current missing keys
      const currentMissingKeys = getMissingKeysReport();

      // Generate recommendations
      const recommendations: string[] = [];
      
      if (languageAnalysis['ar']?.percentageComplete < 90) {
        recommendations.push('Arabic translation is less than 90% complete');
      }
      
      if (currentMissingKeys.length > 0) {
        recommendations.push(`${currentMissingKeys.length} missing keys detected during runtime`);
      }
      
      if (!rtlSupport) {
        recommendations.push('RTL support may not be properly configured');
      }
      
      if (languageAnalysis['en']?.missingKeys.length > 0) {
        recommendations.push('Some keys are missing from English translations');
      }

      // Calculate overall health
      const avgCompleteness = Object.values(languageAnalysis)
        .reduce((sum, lang) => sum + lang.percentageComplete, 0) / 
        Object.keys(languageAnalysis).length;
      
      const overallHealth = Math.round(avgCompleteness * 
        (rtlSupport ? 1 : 0.9) * 
        (fallbackWorking ? 1 : 0.8) * 
        (currentMissingKeys.length === 0 ? 1 : 0.7));

      const report: I18nHealthReport = {
        overallHealth,
        languages: languageAnalysis,
        rtlSupport,
        fallbackWorking,
        missingKeyCount: currentMissingKeys.length,
        recommendations
      };

      setHealthReport(report);
      
      showSuccess(
        `i18n analysis complete. Overall health: ${overallHealth}%`,
        { title: 'Analysis Complete', autoClose: 4000 }
      );

    } catch (error) {
      console.error('Failed to analyze translations:', error);
      showWarning('Failed to analyze translations', { title: 'Analysis Error' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Generate missing keys report
  const generateMissingKeysReport = () => {
    if (!healthReport) return;

    const report = {
      timestamp: new Date().toISOString(),
      languages: healthReport.languages,
      missingKeys: getMissingKeysReport(),
      recommendations: healthReport.recommendations
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { 
      type: 'application/json' 
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `i18n-health-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showInfo('i18n health report downloaded', { title: 'Download Complete' });
  };

  // Test auto-translation
  const testAutoTranslation = async () => {
    if (!autoTranslateText.trim()) return;

    setIsTranslating(true);
    try {
      const result = await translateText(autoTranslateText);
      setTranslatedResult(result);
    } catch (error) {
      console.error('Translation test failed:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  // Sync missing keys with translation files
  const syncMissingKeys = () => {
    const missingKeys = getMissingKeysReport();
    
    if (missingKeys.length === 0) {
      showInfo('No missing keys to sync', { title: 'Sync Complete' });
      return;
    }

    // Create placeholders for missing keys
    const placeholders: Record<string, any> = {};
    
    missingKeys.forEach(key => {
      const keyParts = key.split(':')[1]?.split('.') || key.split('.');
      let current = placeholders;
      
      keyParts.forEach((part, index) => {
        if (index === keyParts.length - 1) {
          current[part] = `🔧 Missing: ${key}`;
        } else {
          if (!current[part]) current[part] = {};
          current = current[part];
        }
      });
    });

    console.log('Missing key placeholders:', placeholders);
    
    showInfo(
      `Generated placeholders for ${missingKeys.length} missing keys. Check console for details.`,
      { title: 'Sync Complete', autoClose: 6000 }
    );
  };

  // Auto-analyze on mount
  useEffect(() => {
    analyzeTranslations();
  }, []);

  const getHealthColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHealthBadgeVariant = (percentage: number) => {
    if (percentage >= 90) return 'default';
    if (percentage >= 70) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Globe className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              i18n Health Check
            </h2>
            <p className="text-sm text-gray-600">
              Translation completeness and system health analysis
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            onClick={analyzeTranslations}
            disabled={isAnalyzing}
            variant="outline"
            size="sm"
          >
            {isAnalyzing ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <BarChart className="h-4 w-4 mr-2" />
            )}
            Re-analyze
          </Button>
          
          {healthReport && (
            <Button
              onClick={generateMissingKeysReport}
              variant="outline"
              size="sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          )}
        </div>
      </div>

      {healthReport && (
        <>
          {/* Overall Health */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Overall Health Score</span>
                <Badge variant={getHealthBadgeVariant(healthReport.overallHealth)}>
                  {healthReport.overallHealth}%
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className={`text-2xl font-bold ${getHealthColor(healthReport.overallHealth)}`}>
                    {healthReport.overallHealth}%
                  </div>
                  <div className="text-sm text-gray-600">Overall Health</div>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center">
                    {healthReport.rtlSupport ? (
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-600" />
                    )}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">RTL Support</div>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center">
                    {healthReport.fallbackWorking ? (
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-600" />
                    )}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">Fallback</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {healthReport.missingKeyCount}
                  </div>
                  <div className="text-sm text-gray-600">Missing Keys</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Language Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Language Translation Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(healthReport.languages).map(([langCode, analysis]) => {
                  const language = supportedLanguages.find(l => l.code === langCode);
                  return (
                    <div key={langCode} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{language?.flag}</span>
                        <div>
                          <div className="font-medium">{language?.nativeName}</div>
                          <div className="text-sm text-gray-600">
                            {analysis.translatedKeys} / {analysis.totalKeys} keys
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className={`text-lg font-semibold ${getHealthColor(analysis.percentageComplete)}`}>
                          {Math.round(analysis.percentageComplete)}%
                        </div>
                        
                        {analysis.missingKeys.length > 0 && (
                          <Badge variant="secondary">
                            {analysis.missingKeys.length} missing
                          </Badge>
                        )}
                        
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${analysis.percentageComplete}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Developer Tools */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Developer Tools
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Missing Keys Management */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium">Missing Keys</div>
                  <div className="text-sm text-gray-600">
                    {healthReport.missingKeyCount} keys missing from runtime
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button onClick={syncMissingKeys} variant="outline" size="sm">
                    Sync Keys
                  </Button>
                  <Button onClick={clearMissingKeys} variant="outline" size="sm">
                    Clear List
                  </Button>
                </div>
              </div>

              {/* Auto-translation Test */}
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="font-medium mb-2">Translation Test</div>
                <div className="flex space-x-2 mb-2">
                  <input
                    type="text"
                    value={autoTranslateText}
                    onChange={(e) => setAutoTranslateText(e.target.value)}
                    placeholder="Enter text to translate..."
                    className="flex-1 p-2 border border-gray-300 rounded text-sm"
                  />
                  <Button
                    onClick={testAutoTranslation}
                    disabled={!autoTranslateText.trim() || isTranslating}
                    size="sm"
                  >
                    {isTranslating ? (
                      <RefreshCw className="h-3 w-3 animate-spin" />
                    ) : (
                      <Languages className="h-3 w-3" />
                    )}
                  </Button>
                </div>
                {translatedResult && (
                  <div className="p-2 bg-blue-50 border border-blue-200 rounded text-sm">
                    <div className="font-medium text-blue-800">Translation:</div>
                    <div className="text-blue-700">{translatedResult}</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          {healthReport.recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-yellow-600" />
                  Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {healthReport.recommendations.map((recommendation, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{recommendation}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {isAnalyzing && !healthReport && (
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-2" />
              <div className="text-gray-600">Analyzing translations...</div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default I18nHealthChecker; 