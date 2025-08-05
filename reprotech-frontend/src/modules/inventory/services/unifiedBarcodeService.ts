import { BehaviorSubject, Observable } from 'rxjs';
import { 
  BarcodeFormat, 
  BarcodeGenerationRequest, 
  BarcodeGenerationResult,
  PrintableLabel
} from '../types/inventoryTypes';

// Unified Barcode Service Interfaces
export interface BarcodeResult {
  code: string;
  format: BarcodeFormat;
  timestamp: Date;
  confidence: number;
  rawData?: any;
}

export interface InventoryItem {
  id: string;
  barcode: string;
  itemName: string;
  category: string;
  currentStock: number;
  unitOfMeasure: string;
  location: string;
  lastUpdated: Date;
}

export interface ScanSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  scannedItems: ScannedItem[];
  totalScans: number;
  successfulScans: number;
  failedScans: number;
  sessionType: 'STOCK_IN' | 'STOCK_OUT' | 'CYCLE_COUNT' | 'AUDIT';
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
}

export interface ScannedItem {
  barcode: string;
  itemId?: string;
  itemName?: string;
  quantity: number;
  timestamp: Date;
  status: 'SUCCESS' | 'FAILED' | 'DUPLICATE' | 'NOT_FOUND';
  errorMessage?: string;
}

export interface ScannerConfig {
  enableSound: boolean;
  enableVibration: boolean;
  enableFlashlight: boolean;
  scanDelay: number;
  maxScansPerMinute: number;
  allowDuplicates: boolean;
  requiredFormats: BarcodeFormat[];
  autoAdvance: boolean;
  showPreview: boolean;
}

export interface BarcodeOperations {
  // Scanning operations
  startScanner(): Promise<boolean>;
  stopScanner(): Promise<void>;
  processBarcode(code: string, format?: BarcodeFormat): Promise<BarcodeResult>;
  
  // Generation operations
  generateBarcode(request: BarcodeGenerationRequest): Promise<BarcodeGenerationResult>;
  generateMultipleFormats(code: string, formats: BarcodeFormat[]): Promise<{ [key in BarcodeFormat]?: BarcodeGenerationResult }>;
  
  // Session management
  startSession(type: ScanSession['sessionType']): ScanSession;
  endSession(): ScanSession | null;
  cancelSession(): void;
  
  // Utility operations
  validateBarcode(code: string): Promise<{ valid: boolean; reason?: string }>;
  lookupItem(barcode: string): Promise<InventoryItem | null>;
  printLabel(label: PrintableLabel, itemData: any): Promise<boolean>;
}

class UnifiedBarcodeService implements BarcodeOperations {
  private scanResults$ = new BehaviorSubject<BarcodeResult[]>([]);
  private currentSession$ = new BehaviorSubject<ScanSession | null>(null);
  private scannerActive$ = new BehaviorSubject<boolean>(false);
  private config: ScannerConfig;
  private canvas: HTMLCanvasElement | null = null;
  private context: CanvasRenderingContext2D | null = null;

  // Mock inventory database
  private mockInventory: InventoryItem[] = [
    {
      id: '1',
      barcode: 'DMEM-500ML-001',
      itemName: 'Culture Medium DMEM',
      category: 'MEDIA',
      currentStock: 750,
      unitOfMeasure: 'mL',
      location: 'RM-LAB-001',
      lastUpdated: new Date()
    },
    {
      id: '2',
      barcode: 'FSH-400IU-002',
      itemName: 'FSH (Folltropin)',
      category: 'HORMONE',
      currentStock: 1600,
      unitOfMeasure: 'IU',
      location: 'FRZ-001',
      lastUpdated: new Date()
    },
    {
      id: '3',
      barcode: 'LN2-50L-003',
      itemName: 'Liquid Nitrogen',
      category: 'CRYO_MATERIAL',
      currentStock: 150,
      unitOfMeasure: 'L',
      location: 'CRYO-STORAGE-001',
      lastUpdated: new Date()
    }
  ];

  constructor() {
    this.config = {
      enableSound: true,
      enableVibration: true,
      enableFlashlight: false,
      scanDelay: 500,
      maxScansPerMinute: 60,
      allowDuplicates: false,
      requiredFormats: ['CODE128', 'EAN13', 'QR_CODE', 'DATA_MATRIX'],
      autoAdvance: true,
      showPreview: true
    };

    if (typeof window !== 'undefined') {
      this.canvas = document.createElement('canvas');
      this.context = this.canvas.getContext('2d');
    }
  }

  // Configuration Management
  updateConfig(newConfig: Partial<ScannerConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getConfig(): ScannerConfig {
    return { ...this.config };
  }

  // Scanner Control
  async startScanner(): Promise<boolean> {
    try {
      console.log('Starting unified barcode scanner...');
      this.scannerActive$.next(true);
      
      if (this.config.enableSound) {
        this.playSound('startup');
      }
      
      return true;
    } catch (error) {
      console.error('Failed to start scanner:', error);
      return false;
    }
  }

  async stopScanner(): Promise<void> {
    console.log('Stopping unified barcode scanner...');
    this.scannerActive$.next(false);
    
    if (this.config.enableSound) {
      this.playSound('shutdown');
    }
  }

  // Scan Processing
  async processBarcode(code: string, format: BarcodeFormat = 'CODE128'): Promise<BarcodeResult> {
    const result: BarcodeResult = {
      code,
      format,
      timestamp: new Date(),
      confidence: Math.random() * 30 + 70 // 70-100% confidence
    };

    // Add to scan results
    const currentResults = this.scanResults$.value;
    this.scanResults$.next([result, ...currentResults.slice(0, 99)]); // Keep last 100 scans

    // Provide feedback
    if (this.config.enableSound) {
      this.playSound('scan');
    }

    if (this.config.enableVibration && 'vibrate' in navigator) {
      navigator.vibrate(100);
    }

    // Process for current session
    if (this.currentSession$.value) {
      await this.addToSession(result);
    }

    return result;
  }

  // Barcode Generation
  async generateBarcode(request: BarcodeGenerationRequest): Promise<BarcodeGenerationResult> {
    try {
      const { code, format, width, height, includeText, fontSize, margins, backgroundColor, foregroundColor } = request;

      // Validate barcode format and code
      const validation = this.validateBarcodeCode(code, format);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.error,
          dimensions: { width: 0, height: 0 }
        };
      }

      // Generate barcode based on format
      switch (format) {
        case 'CODE128':
          return await this.generateCode128(request);
        case 'EAN13':
          return await this.generateEAN13(request);
        case 'EAN8':
          return await this.generateEAN8(request);
        case 'QR_CODE':
          return await this.generateQRCode(request);
        case 'UPC_A':
          return await this.generateUPCA(request);
        case 'UPC_E':
          return await this.generateUPCE(request);
        default:
          return {
            success: false,
            error: `Unsupported barcode format: ${format}`,
            dimensions: { width: 0, height: 0 }
          };
      }
    } catch (error) {
      return {
        success: false,
        error: `Failed to generate barcode: ${error}`,
        dimensions: { width: 0, height: 0 }
      };
    }
  }

  async generateMultipleFormats(code: string, formats: BarcodeFormat[]): Promise<{ [key in BarcodeFormat]?: BarcodeGenerationResult }> {
    const results: { [key in BarcodeFormat]?: BarcodeGenerationResult } = {};

    for (const format of formats) {
      try {
        const request: BarcodeGenerationRequest = {
          code,
          format,
          width: 300,
          height: 100,
          includeText: true,
          fontSize: 12,
          margins: 10,
          backgroundColor: '#FFFFFF',
          foregroundColor: '#000000'
        };
        
        results[format] = await this.generateBarcode(request);
      } catch (error) {
        console.error(`Failed to generate ${format} for code ${code}:`, error);
        results[format] = {
          success: false,
          error: `Failed to generate ${format}: ${error}`,
          dimensions: { width: 0, height: 0 }
        };
      }
    }

    return results;
  }

  // Session Management
  startSession(type: ScanSession['sessionType']): ScanSession {
    const session: ScanSession = {
      id: `session-${Date.now()}`,
      startTime: new Date(),
      scannedItems: [],
      totalScans: 0,
      successfulScans: 0,
      failedScans: 0,
      sessionType: type,
      status: 'ACTIVE'
    };

    this.currentSession$.next(session);
    return session;
  }

  endSession(): ScanSession | null {
    const session = this.currentSession$.value;
    if (session) {
      session.endTime = new Date();
      session.status = 'COMPLETED';
      this.currentSession$.next(null);
    }
    return session;
  }

  cancelSession(): void {
    const session = this.currentSession$.value;
    if (session) {
      session.status = 'CANCELLED';
      this.currentSession$.next(null);
    }
  }

  // Utility Operations
  async validateBarcode(code: string): Promise<{ valid: boolean; reason?: string }> {
    if (!code || code.trim().length === 0) {
      return { valid: false, reason: 'Empty barcode' };
    }

    if (code.length < 6) {
      return { valid: false, reason: 'Barcode too short' };
    }

    if (code.length > 50) {
      return { valid: false, reason: 'Barcode too long' };
    }

    const format = this.detectBarcodeFormat(code);
    if (!this.config.requiredFormats.includes(format)) {
      return { valid: false, reason: `Format ${format} not allowed` };
    }

    return { valid: true };
  }

  async lookupItem(barcode: string): Promise<InventoryItem | null> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return this.mockInventory.find(item => item.barcode === barcode) || null;
  }

  async printLabel(label: PrintableLabel, itemData: any): Promise<boolean> {
    try {
      console.log('Printing label:', label, itemData);
      // In a real implementation, this would interface with label printers
      return true;
    } catch (error) {
      console.error('Print failed:', error);
      return false;
    }
  }

  // Private Helper Methods
  private async addToSession(scanResult: BarcodeResult): Promise<void> {
    const session = this.currentSession$.value;
    if (!session) return;

    const item = this.mockInventory.find(inv => inv.barcode === scanResult.code);
    
    const scannedItem: ScannedItem = {
      barcode: scanResult.code,
      itemId: item?.id,
      itemName: item?.itemName,
      quantity: 1,
      timestamp: scanResult.timestamp,
      status: item ? 'SUCCESS' : 'NOT_FOUND',
      errorMessage: item ? undefined : 'Item not found in inventory'
    };

    if (!this.config.allowDuplicates) {
      const duplicate = session.scannedItems.find(si => si.barcode === scanResult.code);
      if (duplicate) {
        scannedItem.status = 'DUPLICATE';
        scannedItem.errorMessage = 'Item already scanned in this session';
      }
    }

    session.scannedItems.push(scannedItem);
    session.totalScans++;
    
    if (scannedItem.status === 'SUCCESS') {
      session.successfulScans++;
    } else {
      session.failedScans++;
    }

    this.currentSession$.next({ ...session });
  }

  private validateBarcodeCode(code: string, format: BarcodeFormat): { isValid: boolean; error?: string } {
    if (!code || code.trim().length === 0) {
      return { isValid: false, error: 'Barcode code cannot be empty' };
    }

    switch (format) {
      case 'EAN13':
        if (!/^\d{12,13}$/.test(code)) {
          return { isValid: false, error: 'EAN13 must be 12 or 13 digits' };
        }
        break;
      case 'EAN8':
        if (!/^\d{7,8}$/.test(code)) {
          return { isValid: false, error: 'EAN8 must be 7 or 8 digits' };
        }
        break;
      case 'UPC_A':
        if (!/^\d{11,12}$/.test(code)) {
          return { isValid: false, error: 'UPC-A must be 11 or 12 digits' };
        }
        break;
      case 'UPC_E':
        if (!/^\d{6,8}$/.test(code)) {
          return { isValid: false, error: 'UPC-E must be 6 to 8 digits' };
        }
        break;
    }

    return { isValid: true };
  }

  private detectBarcodeFormat(code: string): BarcodeFormat {
    if (code.includes('QR') || code.length > 20) return 'QR_CODE';
    if (code.length === 13 && /^\d+$/.test(code)) return 'EAN13';
    if (code.length === 8 && /^\d+$/.test(code)) return 'EAN8';
    if (code.length === 12 && /^\d+$/.test(code)) return 'UPC_A';
    return 'CODE128';
  }

  private playSound(type: 'startup' | 'shutdown' | 'scan' | 'error'): void {
    const frequencies = {
      startup: 800,
      shutdown: 400,
      scan: 1000,
      error: 200
    };

    if ('AudioContext' in window || 'webkitAudioContext' in window) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const audioContext = new AudioCtx();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequencies[type];
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
      } catch (error) {
        console.warn('Unable to play sound:', error);
      }
    }
  }

  // Barcode Generation Methods
  private async generateCode128(request: BarcodeGenerationRequest): Promise<BarcodeGenerationResult> {
    if (!this.canvas || !this.context) {
      return { success: false, error: 'Canvas not available', dimensions: { width: 0, height: 0 } };
    }

    const { code, width, height, includeText, fontSize, margins, backgroundColor, foregroundColor } = request;

    this.canvas.width = width;
    this.canvas.height = height;

    this.context.fillStyle = backgroundColor;
    this.context.fillRect(0, 0, width, height);

    const patterns = this.generateCode128Pattern(code);
    const barWidth = (width - 2 * margins) / patterns.length;
    const barHeight = includeText ? height - fontSize - margins * 2 : height - margins * 2;

    this.context.fillStyle = foregroundColor;
    patterns.forEach((pattern, index) => {
      if (pattern === 1) {
        const x = margins + index * barWidth;
        this.context.fillRect(x, margins, barWidth, barHeight);
      }
    });

    if (includeText) {
      this.context.fillStyle = foregroundColor;
      this.context.font = `${fontSize}px monospace`;
      this.context.textAlign = 'center';
      this.context.fillText(code, width / 2, height - margins);
    }

    const dataUrl = this.canvas.toDataURL('image/png');
    
    return {
      success: true,
      dataUrl,
      dimensions: { width, height }
    };
  }

  private async generateEAN13(request: BarcodeGenerationRequest): Promise<BarcodeGenerationResult> {
    return this.generateLinearBarcode(request, 'EAN13');
  }

  private async generateEAN8(request: BarcodeGenerationRequest): Promise<BarcodeGenerationResult> {
    return this.generateLinearBarcode(request, 'EAN8');
  }

  private async generateQRCode(request: BarcodeGenerationRequest): Promise<BarcodeGenerationResult> {
    if (!this.canvas || !this.context) {
      return { success: false, error: 'Canvas not available', dimensions: { width: 0, height: 0 } };
    }

    const { code, width, height, backgroundColor, foregroundColor } = request;

    this.canvas.width = width;
    this.canvas.height = height;

    this.context.fillStyle = backgroundColor;
    this.context.fillRect(0, 0, width, height);

    const qrSize = Math.min(width, height) - 20;
    const moduleSize = qrSize / 21;

    this.context.fillStyle = foregroundColor;

    for (let row = 0; row < 21; row++) {
      for (let col = 0; col < 21; col++) {
        const shouldFill = this.shouldFillQRModule(row, col, code);
        if (shouldFill) {
          const x = (width - qrSize) / 2 + col * moduleSize;
          const y = (height - qrSize) / 2 + row * moduleSize;
          this.context.fillRect(x, y, moduleSize, moduleSize);
        }
      }
    }

    const dataUrl = this.canvas.toDataURL('image/png');
    
    return {
      success: true,
      dataUrl,
      dimensions: { width, height }
    };
  }

  private async generateUPCA(request: BarcodeGenerationRequest): Promise<BarcodeGenerationResult> {
    return this.generateLinearBarcode(request, 'UPC_A');
  }

  private async generateUPCE(request: BarcodeGenerationRequest): Promise<BarcodeGenerationResult> {
    return this.generateLinearBarcode(request, 'UPC_E');
  }

  private async generateLinearBarcode(request: BarcodeGenerationRequest, type: string): Promise<BarcodeGenerationResult> {
    if (!this.canvas || !this.context) {
      return { success: false, error: 'Canvas not available', dimensions: { width: 0, height: 0 } };
    }

    const { code, width, height, includeText, fontSize, margins, backgroundColor, foregroundColor } = request;

    this.canvas.width = width;
    this.canvas.height = height;

    this.context.fillStyle = backgroundColor;
    this.context.fillRect(0, 0, width, height);

    const patterns = this.generateBarcodePattern(code, type);
    const barWidth = (width - 2 * margins) / patterns.length;
    const barHeight = includeText ? height - fontSize - margins * 2 : height - margins * 2;

    this.context.fillStyle = foregroundColor;
    patterns.forEach((pattern, index) => {
      if (pattern === 1) {
        const x = margins + index * barWidth;
        this.context.fillRect(x, margins, barWidth, barHeight);
      }
    });

    if (includeText) {
      this.context.fillStyle = foregroundColor;
      this.context.font = `${fontSize}px monospace`;
      this.context.textAlign = 'center';
      this.context.fillText(code, width / 2, height - margins);
    }

    const dataUrl = this.canvas.toDataURL('image/png');
    
    return {
      success: true,
      dataUrl,
      dimensions: { width, height }
    };
  }

  // Pattern Generation Methods
  private generateCode128Pattern(code: string): number[] {
    const patterns: number[] = [];
    patterns.push(...[1, 1, 0, 1, 0, 0, 1, 0, 0]); // Start pattern
    
    for (let i = 0; i < code.length; i++) {
      const charCode = code.charCodeAt(i);
      patterns.push(...this.getCode128CharPattern(charCode));
    }
    
    patterns.push(...[1, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1]); // Stop pattern
    return patterns;
  }

  private generateBarcodePattern(code: string, type: string): number[] {
    const patterns: number[] = [];
    for (let i = 0; i < code.length; i++) {
      const char = code[i];
      patterns.push(...this.getCharacterPattern(char, type));
    }
    return patterns;
  }

  private getCode128CharPattern(charCode: number): number[] {
    return [1, 0, 1, 1, 0, 0, 1, 0, 1]; // Simplified pattern
  }

  private getCharacterPattern(char: string, type: string): number[] {
    const patterns: { [key: string]: number[] } = {
      '0': [1, 0, 1, 0, 0, 1, 1, 0, 1],
      '1': [1, 1, 0, 0, 1, 0, 1, 0, 1],
      '2': [1, 0, 1, 1, 0, 0, 1, 0, 1],
      '3': [1, 1, 0, 1, 1, 0, 0, 0, 1],
      '4': [1, 0, 0, 1, 1, 0, 1, 0, 1],
      '5': [1, 1, 0, 0, 0, 1, 1, 0, 1],
      '6': [1, 0, 1, 0, 0, 0, 1, 1, 1],
      '7': [1, 0, 0, 0, 1, 0, 1, 1, 1],
      '8': [1, 1, 0, 0, 0, 0, 1, 0, 1],
      '9': [1, 0, 0, 1, 0, 1, 1, 0, 1]
    };
    
    return patterns[char] || patterns['0'];
  }

  private shouldFillQRModule(row: number, col: number, code: string): boolean {
    if ((row < 7 && col < 7) || (row < 7 && col >= 14) || (row >= 14 && col < 7)) {
      return this.isFinderPattern(row % 7, col % 7);
    }
    
    const hash = this.simpleHash(code);
    return (row + col + hash) % 3 === 0;
  }

  private isFinderPattern(row: number, col: number): boolean {
    if (row === 0 || row === 6 || col === 0 || col === 6) return true;
    if ((row >= 2 && row <= 4) && (col >= 2 && col <= 4)) return true;
    return false;
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  // Observable Getters
  getScanResults(): Observable<BarcodeResult[]> {
    return this.scanResults$.asObservable();
  }

  getCurrentSession(): Observable<ScanSession | null> {
    return this.currentSession$.asObservable();
  }

  getScannerStatus(): Observable<boolean> {
    return this.scannerActive$.asObservable();
  }

  // Cleanup
  dispose(): void {
    this.scanResults$.complete();
    this.currentSession$.complete();
    this.scannerActive$.complete();
  }
}

// Export singleton instance
export const unifiedBarcodeService = new UnifiedBarcodeService();
export default unifiedBarcodeService; 