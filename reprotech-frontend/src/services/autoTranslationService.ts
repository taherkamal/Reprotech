import i18n from '../i18n';

interface TranslationCache {
  [key: string]: {
    [targetLang: string]: string;
  };
}

interface AutoTranslationConfig {
  enabled: boolean;
  cacheExpiry: number; // in milliseconds
  maxCacheSize: number;
  supportedLanguages: string[];
  fallbackLanguage: string;
}

class AutoTranslationService {
  private cache: TranslationCache = {};
  private cacheTimestamps: { [key: string]: number } = {};
  private config: AutoTranslationConfig = {
    enabled: true,
    cacheExpiry: 30 * 60 * 1000, // 30 minutes
    maxCacheSize: 1000,
    supportedLanguages: ['en', 'ar'],
    fallbackLanguage: 'en'
  };

  /**
   * Detect if text contains Arabic characters
   */
  private detectLanguage(text: string): string {
    const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
    return arabicPattern.test(text) ? 'ar' : 'en';
  }

  /**
   * Clean cache when it exceeds max size
   */
  private cleanCache(): void {
    const cacheKeys = Object.keys(this.cache);
    if (cacheKeys.length > this.config.maxCacheSize) {
      // Remove oldest entries
      const sortedKeys = cacheKeys.sort((a, b) => 
        this.cacheTimestamps[a] - this.cacheTimestamps[b]
      );
      const keysToRemove = sortedKeys.slice(0, Math.floor(this.config.maxCacheSize * 0.3));
      
      keysToRemove.forEach(key => {
        delete this.cache[key];
        delete this.cacheTimestamps[key];
      });
    }
  }

  /**
   * Check if cache entry is expired
   */
  private isCacheExpired(key: string): boolean {
    const timestamp = this.cacheTimestamps[key];
    if (!timestamp) return true;
    return Date.now() - timestamp > this.config.cacheExpiry;
  }

  /**
   * Mock translation API - replace with real translation service
   */
  private async mockTranslateAPI(text: string, targetLang: string): Promise<string> {
    // Mock API translation mappings for common veterinary terms
    const translations: { [key: string]: { [lang: string]: string } } = {
      // Animal names and IDs
      'Camel': { ar: 'الجمل' },
      'Bovine': { ar: 'البقري' },
      'Equine': { ar: 'الخيول' },
      'Dairy Cow': { ar: 'بقرة حلوب' },
      'Bull': { ar: 'ثور' },
      
      // Status terms
      'Active': { ar: 'نشط' },
      'Inactive': { ar: 'غير نشط' },
      'Pending': { ar: 'قيد الانتظار' },
      'Completed': { ar: 'مكتمل' },
      'In Progress': { ar: 'قيد التنفيذ' },
      'Failed': { ar: 'فشل' },
      'Success': { ar: 'نجح' },
      
      // Customer/Company names (examples)
      'Al-Rashid Farm': { ar: 'مزرعة الراشد' },
      'Desert Veterinary Clinic': { ar: 'عيادة الصحراء البيطرية' },
      'Arabian Livestock Company': { ar: 'شركة الماشية العربية' },
      
      // Procedure names
      'Ultrasound Examination': { ar: 'فحص الموجات فوق الصوتية' },
      'Embryo Transfer': { ar: 'نقل الأجنة' },
      'Artificial Insemination': { ar: 'التلقيح الاصطناعي' },
      'Blood Test': { ar: 'فحص الدم' },
      'Vaccination': { ar: 'التطعيم' },
      
      // Common field values
      'High': { ar: 'عالي' },
      'Medium': { ar: 'متوسط' },
      'Low': { ar: 'منخفض' },
      'Normal': { ar: 'طبيعي' },
      'Abnormal': { ar: 'غير طبيعي' },
      'Positive': { ar: 'إيجابي' },
      'Negative': { ar: 'سلبي' },
      
      // Locations
      'Laboratory': { ar: 'المختبر' },
      'Clinic': { ar: 'العيادة' },
      'Farm': { ar: 'المزرعة' },
      'Field': { ar: 'الحقل' },
      
      // Time references
      'Today': { ar: 'اليوم' },
      'Yesterday': { ar: 'أمس' },
      'This Week': { ar: 'هذا الأسبوع' },
      'This Month': { ar: 'هذا الشهر' },
      'Last Month': { ar: 'الشهر الماضي' },
      
      // Business & Customer terminology
      'Agricultural Research Center': { ar: 'مركز البحوث الزراعية' },
      'Livestock Development Company': { ar: 'شركة تطوير الثروة الحيوانية' },
      'National Livestock Authority': { ar: 'الهيئة الوطنية للثروة الحيوانية' },
      'Royal Stud Farm': { ar: 'مزرعة الخيول الملكية' },
      'Advanced Genetics Lab': { ar: 'مختبر الوراثة المتقدمة' },
      'Modern Farm Enterprises': { ar: 'مؤسسات المزارع الحديثة' },
      'Desert Research Institute': { ar: 'معهد بحوث الصحراء' },
      'Biotechnology Solutions': { ar: 'حلول التكنولوجيا الحيوية' },
      'Elite Breeding Program': { ar: 'برنامج التربية النخبوية' },
      'Camel Racing Club': { ar: 'نادي سباق الإبل' },
      
      // Customer categories & status
      'Standard': { ar: 'عادي' },
      'Premium': { ar: 'مميز' },
      'VIP': { ar: 'كبار الشخصيات' },
      'Research': { ar: 'بحثي' },
      'Suspended': { ar: 'معلق' },
      'Approved': { ar: 'معتمد' },
      'Rejected': { ar: 'مرفوض' },
      
      // Business titles & departments
      'Chief Executive Officer': { ar: 'الرئيس التنفيذي' },
      'Research Director': { ar: 'مدير البحوث' },
      'Operations Manager': { ar: 'مدير العمليات' },
      'Veterinary Supervisor': { ar: 'مشرف بيطري' },
      'Laboratory Technician': { ar: 'فني مختبر' },
      'Field Coordinator': { ar: 'منسق ميداني' },
      'Quality Assurance': { ar: 'ضمان الجودة' },
      'Sales Representative': { ar: 'مندوب مبيعات' },
      'Technical Support': { ar: 'الدعم الفني' },
      'Project Manager': { ar: 'مدير المشروع' },
      
      // Company types
      'LLC': { ar: 'ش.ذ.م.م' },
      'Company': { ar: 'شركة' },
      'Corporation': { ar: 'مؤسسة' },
      'Enterprise': { ar: 'مؤسسة' },
      'Institute': { ar: 'معهد' },
      'Center': { ar: 'مركز' },
      'Ranch': { ar: 'مزرعة' },
      'Facility': { ar: 'منشأة' },
    };

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));

    // Return translation if available, otherwise return original text
    const translation = translations[text]?.[targetLang];
    return translation || text;
  }

  /**
   * Translate text with caching and language detection
   */
  async translateText(text: string, targetLang?: string): Promise<string> {
    if (!this.config.enabled || !text || text.trim() === '') {
      return text;
    }

    // Use current i18n language if not specified
    const target = targetLang || i18n.language;
    
    // Detect source language
    const sourceLanguage = this.detectLanguage(text);
    
    // No translation needed if source and target are the same
    if (sourceLanguage === target) {
      return text;
    }

    // Generate cache key
    const cacheKey = `${text.trim().toLowerCase()}_${sourceLanguage}_${target}`;

    // Check cache first
    if (this.cache[cacheKey] && !this.isCacheExpired(cacheKey)) {
      return this.cache[cacheKey][target];
    }

    try {
      // Translate using mock API
      const translation = await this.mockTranslateAPI(text, target);
      
      // Cache the result
      if (!this.cache[cacheKey]) {
        this.cache[cacheKey] = {};
      }
      this.cache[cacheKey][target] = translation;
      this.cacheTimestamps[cacheKey] = Date.now();
      
      // Clean cache if needed
      this.cleanCache();
      
      return translation;
    } catch (error) {
      console.warn('Auto-translation failed:', error);
      return text; // Return original text on error
    }
  }

  /**
   * Translate an array of texts
   */
  async translateArray(texts: string[], targetLang?: string): Promise<string[]> {
    const translations = await Promise.all(
      texts.map(text => this.translateText(text, targetLang))
    );
    return translations;
  }

  /**
   * Translate object properties
   */
  async translateObject(
    obj: Record<string, any>, 
    fieldsToTranslate: string[], 
    targetLang?: string
  ): Promise<Record<string, any>> {
    const translatedObj = { ...obj };
    
    for (const field of fieldsToTranslate) {
      if (obj[field] && typeof obj[field] === 'string') {
        translatedObj[field] = await this.translateText(obj[field], targetLang);
      }
    }
    
    return translatedObj;
  }

  /**
   * Translate array of objects
   */
  async translateObjectArray(
    objects: Record<string, any>[], 
    fieldsToTranslate: string[], 
    targetLang?: string
  ): Promise<Record<string, any>[]> {
    const translations = await Promise.all(
      objects.map(obj => this.translateObject(obj, fieldsToTranslate, targetLang))
    );
    return translations;
  }

  /**
   * Get translation statistics
   */
  getStats(): {
    cacheSize: number;
    cacheHitRate: number;
    supportedLanguages: string[];
    isEnabled: boolean;
  } {
    return {
      cacheSize: Object.keys(this.cache).length,
      cacheHitRate: 0, // Would need hit/miss tracking
      supportedLanguages: this.config.supportedLanguages,
      isEnabled: this.config.enabled
    };
  }

  /**
   * Clear translation cache
   */
  clearCache(): void {
    this.cache = {};
    this.cacheTimestamps = {};
  }

  /**
   * Enable/disable auto-translation
   */
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<AutoTranslationConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}

// Create singleton instance
export const autoTranslationService = new AutoTranslationService();

// Helper hooks for React components
export const useAutoTranslation = () => {
  const currentLanguage = i18n.language;

  const translateText = async (text: string): Promise<string> => {
    return autoTranslationService.translateText(text, currentLanguage);
  };

  const translateArray = async (texts: string[]): Promise<string[]> => {
    return autoTranslationService.translateArray(texts, currentLanguage);
  };

  const translateObject = async (
    obj: Record<string, any>, 
    fieldsToTranslate: string[]
  ): Promise<Record<string, any>> => {
    return autoTranslationService.translateObject(obj, fieldsToTranslate, currentLanguage);
  };

  const translateObjectArray = async (
    objects: Record<string, any>[], 
    fieldsToTranslate: string[]
  ): Promise<Record<string, any>[]> => {
    return autoTranslationService.translateObjectArray(objects, fieldsToTranslate, currentLanguage);
  };

  return {
    translateText,
    translateArray,
    translateObject,
    translateObjectArray,
    currentLanguage,
    clearCache: () => autoTranslationService.clearCache(),
    getStats: () => autoTranslationService.getStats()
  };
};

export default autoTranslationService; 
