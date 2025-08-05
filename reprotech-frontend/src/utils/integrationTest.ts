// Frontend-Backend Integration Test
// This file verifies the connection between the frontend and backend

import { apiClient } from '../api/apiClient';

export const testBackendConnection = async () => {
  try {
    console.log('🔄 Testing frontend-backend integration...');
    
    // Test 1: Health check
    const healthResponse = await apiClient.get('/health');
    console.log('✅ Health check successful:', healthResponse.data);
    
    // Test 2: Animals endpoint (simplified test - no separate db health check)
    const animalsResponse = await apiClient.get('/animals?limit=1');
    console.log('✅ Animals API successful:', animalsResponse.data);
    
    return {
      success: true,
      message: 'All integration tests passed!',
      details: {
        health: healthResponse.status === 200,
        animals: animalsResponse.status === 200
      }
    };
  } catch (error: any) {
    console.error('❌ Integration test failed:', error);
    return {
      success: false,
      message: 'Integration test failed',
      error: error.message || 'Unknown error'
    };
  }
};

// Auto-run test in development mode
if (import.meta.env.DEV) {
  console.log('🚀 Running integration test in development mode...');
  testBackendConnection().then(result => {
    if (result.success) {
      console.log('🎉 Frontend-Backend integration is working perfectly!');
    } else {
      console.warn('⚠️ Integration issues detected:', result.message);
    }
  });
}
