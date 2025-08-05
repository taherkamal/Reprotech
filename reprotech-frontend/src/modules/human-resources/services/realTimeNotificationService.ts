// Real-time Notification Service
// Infrastructure for WebSocket/Firebase integration

import { 
  HRNotification, 
  WebSocketMessage, 
  NotificationUpdate 
} from '../types/notificationTypes';

export interface RealTimeConfig {
  websocketUrl?: string;
  firebaseConfig?: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    messagingSenderId: string;
    appId: string;
  };
  enableWebSocket: boolean;
  enableFirebase: boolean;
  enablePushNotifications: boolean;
  debug: boolean;
}

export class RealTimeNotificationService {
  private static instance: RealTimeNotificationService;
  private config: RealTimeConfig;
  private websocket: WebSocket | null = null;
  private firebaseMessaging: any = null;
  private listeners: Map<string, Function[]> = new Map();
  private connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error' = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private heartbeatInterval: NodeJS.Timeout | null = null;

  private constructor(config: RealTimeConfig) {
    this.config = config;
    this.setupEventListeners();
  }

  public static getInstance(config?: RealTimeConfig): RealTimeNotificationService {
    if (!RealTimeNotificationService.instance && config) {
      RealTimeNotificationService.instance = new RealTimeNotificationService(config);
    }
    return RealTimeNotificationService.instance;
  }

  // Initialize real-time connections
  public async initialize(): Promise<void> {
    this.log('Initializing real-time notification service...');
    
    try {
      if (this.config.enableWebSocket) {
        await this.initializeWebSocket();
      }
      
      if (this.config.enableFirebase) {
        await this.initializeFirebase();
      }
      
      if (this.config.enablePushNotifications) {
        await this.initializePushNotifications();
      }
      
      this.log('Real-time notification service initialized successfully');
    } catch (error) {
      this.log('Error initializing real-time service:', error);
      throw error;
    }
  }

  // WebSocket Implementation
  private async initializeWebSocket(): Promise<void> {
    if (!this.config.websocketUrl) {
      this.log('WebSocket URL not configured');
      return;
    }

    this.connectionStatus = 'connecting';
    
    try {
      this.websocket = new WebSocket(this.config.websocketUrl);
      
      this.websocket.onopen = this.handleWebSocketOpen.bind(this);
      this.websocket.onmessage = this.handleWebSocketMessage.bind(this);
      this.websocket.onclose = this.handleWebSocketClose.bind(this);
      this.websocket.onerror = this.handleWebSocketError.bind(this);
      
    } catch (error) {
      this.log('Error creating WebSocket connection:', error);
      this.connectionStatus = 'error';
      throw error;
    }
  }

  private handleWebSocketOpen(event: Event): void {
    this.log('WebSocket connected');
    this.connectionStatus = 'connected';
    this.reconnectAttempts = 0;
    this.startHeartbeat();
    this.emit('connected', { type: 'websocket' });
  }

  private handleWebSocketMessage(event: MessageEvent): void {
    try {
      const message: WebSocketMessage = JSON.parse(event.data);
      this.log('Received WebSocket message:', message);
      
      switch (message.type) {
        case 'notification':
          this.emit('notification', message.data);
          break;
        case 'update':
          this.emit('notificationUpdate', message.data);
          break;
        case 'delete':
          this.emit('notificationDelete', message.data);
          break;
        case 'batch':
          this.emit('notificationBatch', message.data);
          break;
        default:
          this.log('Unknown message type:', message.type);
      }
    } catch (error) {
      this.log('Error parsing WebSocket message:', error);
    }
  }

  private handleWebSocketClose(event: CloseEvent): void {
    this.log('WebSocket disconnected:', event.code, event.reason);
    this.connectionStatus = 'disconnected';
    this.stopHeartbeat();
    this.emit('disconnected', { type: 'websocket', code: event.code, reason: event.reason });
    
    // Attempt to reconnect
    this.attemptReconnect();
  }

  private handleWebSocketError(event: Event): void {
    this.log('WebSocket error:', event);
    this.connectionStatus = 'error';
    this.emit('error', { type: 'websocket', event });
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.log('Max reconnection attempts reached');
      return;
    }
    
    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000); // Exponential backoff
    
    this.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      this.initializeWebSocket();
    }, delay);
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
        this.websocket.send(JSON.stringify({ type: 'heartbeat', timestamp: Date.now() }));
      }
    }, 30000); // Send heartbeat every 30 seconds
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Firebase Implementation
  private async initializeFirebase(): Promise<void> {
    try {
      this.log('Initializing Firebase messaging...');
      
      // Dynamic import to avoid bundling Firebase unless needed
      const { initializeApp } = await import('firebase/app');
      const { getMessaging, getToken, onMessage } = await import('firebase/messaging');
      
      const app = initializeApp(this.config.firebaseConfig!);
      this.firebaseMessaging = getMessaging(app);
      
      // Request permission for notifications
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        this.log('Firebase notification permission granted');
        
        // Get registration token
        const token = await getToken(this.firebaseMessaging, {
          vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY
        });
        
        this.log('Firebase registration token:', token);
        this.emit('firebaseToken', token);
        
        // Listen for foreground messages
        onMessage(this.firebaseMessaging, (payload) => {
          this.log('Firebase foreground message:', payload);
          this.handleFirebaseMessage(payload);
        });
        
      } else {
        this.log('Firebase notification permission denied');
      }
      
    } catch (error) {
      this.log('Error initializing Firebase:', error);
      throw error;
    }
  }

  private handleFirebaseMessage(payload: any): void {
    try {
      // Convert Firebase message to our notification format
      const notification: HRNotification = {
        id: payload.messageId || Date.now().toString(),
        title: payload.notification?.title || 'New Notification',
        message: payload.notification?.body || '',
        recipientId: payload.data?.recipientId || '',
        recipientRole: payload.data?.recipientRole || 'Employee',
        type: payload.data?.type || 'System',
        priority: payload.data?.priority || 'Medium',
        status: 'Unread',
        createdAt: new Date().toISOString(),
        actionRequired: payload.data?.actionRequired === 'true',
        actionUrl: payload.data?.actionUrl,
        actionLabel: payload.data?.actionLabel,
        relatedEntityId: payload.data?.relatedEntityId,
        relatedEntityType: payload.data?.relatedEntityType,
        tags: payload.data?.tags ? JSON.parse(payload.data.tags) : []
      };
      
      this.emit('notification', notification);
      
      // Show browser notification if supported
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: notification.id,
          requireInteraction: notification.actionRequired,
          actions: notification.actionRequired ? [
            {
              action: 'view',
              title: notification.actionLabel || 'View'
            }
          ] : undefined
        });
      }
      
    } catch (error) {
      this.log('Error handling Firebase message:', error);
    }
  }

  // Push Notifications Implementation
  private async initializePushNotifications(): Promise<void> {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      this.log('Push notifications not supported');
      return;
    }
    
    try {
      // Register service worker
      const registration = await navigator.serviceWorker.register('/sw.js');
      this.log('Service worker registered:', registration);
      
      // Check if already subscribed
      const existingSubscription = await registration.pushManager.getSubscription();
      
      if (!existingSubscription) {
        // Subscribe to push notifications
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this.urlBase64ToUint8Array(process.env.REACT_APP_VAPID_PUBLIC_KEY || '')
        });
        
        this.log('Push subscription:', subscription);
        this.emit('pushSubscription', subscription);
      }
      
    } catch (error) {
      this.log('Error initializing push notifications:', error);
    }
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    
    return outputArray;
  }

  // Event Management
  public on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  public off(event: string, callback: Function): void {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)!;
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data?: any): void {
    if (this.listeners.has(event)) {
      this.listeners.get(event)!.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          this.log('Error in event callback:', error);
        }
      });
    }
  }

  // Utility Methods
  public getConnectionStatus(): string {
    return this.connectionStatus;
  }

  public isConnected(): boolean {
    return this.connectionStatus === 'connected';
  }

  public sendMessage(message: any): boolean {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify(message));
      return true;
    }
    return false;
  }

  public disconnect(): void {
    this.log('Disconnecting real-time service...');
    
    if (this.websocket) {
      this.websocket.close(1000, 'Manual disconnect');
      this.websocket = null;
    }
    
    this.stopHeartbeat();
    this.connectionStatus = 'disconnected';
    this.emit('disconnected', { type: 'manual' });
  }

  // Event listener setup
  private setupEventListeners(): void {
    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.log('Page hidden - reducing activity');
      } else {
        this.log('Page visible - resuming normal activity');
        // Refresh connection if needed
        if (this.connectionStatus === 'disconnected' && this.config.enableWebSocket) {
          this.initializeWebSocket();
        }
      }
    });
    
    // Handle online/offline status
    window.addEventListener('online', () => {
      this.log('Browser is online - attempting to reconnect');
      if (this.connectionStatus === 'disconnected' && this.config.enableWebSocket) {
        this.initializeWebSocket();
      }
    });
    
    window.addEventListener('offline', () => {
      this.log('Browser is offline');
      this.connectionStatus = 'disconnected';
    });
  }

  private log(message: string, ...args: any[]): void {
    if (this.config.debug) {
      console.log(`[RealTimeNotificationService] ${message}`, ...args);
    }
  }
}

// Service Worker Template (to be created as /public/sw.js)
export const ServiceWorkerTemplate = `
self.addEventListener('push', function(event) {
  const options = {
    body: event.data ? event.data.text() : 'New notification',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'View',
        icon: '/images/checkmark.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/images/xmark.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('HR Notification', options)
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  
  if (event.action === 'explore') {
    // Open the app
    event.waitUntil(
      clients.openWindow('/hr')
    );
  }
});
`;

// Hook for React components (import React separately when using)
import { useState, useEffect } from 'react';

export const useRealTimeNotifications = (config: RealTimeConfig) => {
  const [service, setService] = useState<RealTimeNotificationService | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string>('disconnected');
  const [notifications, setNotifications] = useState<HRNotification[]>([]);

  useEffect(() => {
    const rtService = RealTimeNotificationService.getInstance(config);
    setService(rtService);

    // Setup event listeners
    const handleConnectionChange = (status: string) => {
      setConnectionStatus(status);
    };

    const handleNewNotification = (notification: HRNotification) => {
      setNotifications(prev => [notification, ...prev]);
    };

    rtService.on('connected', () => handleConnectionChange('connected'));
    rtService.on('disconnected', () => handleConnectionChange('disconnected'));
    rtService.on('error', () => handleConnectionChange('error'));
    rtService.on('notification', handleNewNotification);

    // Initialize service
    rtService.initialize().catch(console.error);

    return () => {
      rtService.off('connected', () => handleConnectionChange('connected'));
      rtService.off('disconnected', () => handleConnectionChange('disconnected'));
      rtService.off('error', () => handleConnectionChange('error'));
      rtService.off('notification', handleNewNotification);
    };
  }, [config]);

  return {
    service,
    connectionStatus,
    notifications,
    isConnected: connectionStatus === 'connected'
  };
};

// Configuration for development/production
export const defaultConfig: RealTimeConfig = {
  websocketUrl: process.env.REACT_APP_WS_URL || 'ws://localhost:8080/notifications',
  enableWebSocket: process.env.REACT_APP_ENABLE_WEBSOCKET === 'true',
  enableFirebase: process.env.REACT_APP_ENABLE_FIREBASE === 'true',
  enablePushNotifications: process.env.REACT_APP_ENABLE_PUSH === 'true',
  debug: process.env.NODE_ENV === 'development',
  firebaseConfig: {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY || '',
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || '',
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.REACT_APP_FIREBASE_APP_ID || ''
  }
}; 