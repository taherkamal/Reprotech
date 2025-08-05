import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AnimalSelector } from '@/shared/components/selectors/AnimalSelector';
import { CustomerSelector } from '@/shared/components/selectors/CustomerSelector';
import { fastApiHealthCheck, fastApiRoot } from '@/services/fastApiService';
import { animalsService, customersService } from '@/services/fastApiServices';

export function TestIntegration() {
  const [healthStatus, setHealthStatus] = useState<any>(null);
  const [rootStatus, setRootStatus] = useState<any>(null);
  const [animals, setAnimals] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<number>();
  const [selectedCustomer, setSelectedCustomer] = useState<number>();

  // Test FastAPI health check
  const testHealthCheck = async () => {
    try {
      setLoading(true);
      const health = await fastApiHealthCheck();
      setHealthStatus(health);
      console.log('Health check result:', health);
    } catch (error) {
      console.error('Health check failed:', error);
      setHealthStatus({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  // Test FastAPI root endpoint
  const testRootEndpoint = async () => {
    try {
      setLoading(true);
      const root = await fastApiRoot();
      setRootStatus(root);
      console.log('Root endpoint result:', root);
    } catch (error) {
      console.error('Root endpoint failed:', error);
      setRootStatus({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  // Test animals API
  const testAnimalsAPI = async () => {
    try {
      setLoading(true);
      const response = await animalsService.getAnimals({ limit: 10 });
      setAnimals(response.items || []);
      console.log('Animals API result:', response);
    } catch (error) {
      console.error('Animals API failed:', error);
      setAnimals([]);
    } finally {
      setLoading(false);
    }
  };

  // Test customers API
  const testCustomersAPI = async () => {
    try {
      setLoading(true);
      const response = await customersService.getCustomers({ limit: 10 });
      setCustomers(response.items || []);
      console.log('Customers API result:', response);
    } catch (error) {
      console.error('Customers API failed:', error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  // Test all APIs
  const testAllAPIs = async () => {
    await Promise.all([
      testHealthCheck(),
      testRootEndpoint(),
      testAnimalsAPI(),
      testCustomersAPI()
    ]);
  };

  useEffect(() => {
    // Test APIs on component mount
    testAllAPIs();
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">FastAPI Integration Test</h1>
          <p className="text-muted-foreground">
            Testing the connection between React frontend and FastAPI backend
          </p>
        </div>
        <Button onClick={testAllAPIs} disabled={loading}>
          {loading ? "Testing..." : "Test All APIs"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Health Check */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Health Check
              {healthStatus && (
                <Badge variant={healthStatus.status === "healthy" ? "default" : "destructive"}>
                  {healthStatus.status || "Error"}
                </Badge>
              )}
            </CardTitle>
            <CardDescription>FastAPI backend health status</CardDescription>
          </CardHeader>
          <CardContent>
            {healthStatus ? (
              <div className="space-y-2">
                <div className="text-sm">
                  <strong>Status:</strong> {healthStatus.status || "Unknown"}
                </div>
                {healthStatus.timestamp && (
                  <div className="text-sm">
                    <strong>Timestamp:</strong> {new Date(healthStatus.timestamp).toLocaleString()}
                  </div>
                )}
                {healthStatus.response_time_ms && (
                  <div className="text-sm">
                    <strong>Response Time:</strong> {healthStatus.response_time_ms.toFixed(2)}ms
                  </div>
                )}
                {healthStatus.unhealthy_services && (
                  <div className="text-sm text-red-600">
                    <strong>Issues:</strong> {healthStatus.unhealthy_services.join(", ")}
                  </div>
                )}
                {healthStatus.error && (
                  <div className="text-sm text-red-600">
                    <strong>Error:</strong> {healthStatus.error}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-muted-foreground">No health check data</div>
            )}
          </CardContent>
        </Card>

        {/* Root Endpoint */}
        <Card>
          <CardHeader>
            <CardTitle>Root Endpoint</CardTitle>
            <CardDescription>FastAPI root endpoint response</CardDescription>
          </CardHeader>
          <CardContent>
            {rootStatus ? (
              <div className="space-y-2">
                {rootStatus.message && (
                  <div className="text-sm">
                    <strong>Message:</strong> {rootStatus.message}
                  </div>
                )}
                {rootStatus.version && (
                  <div className="text-sm">
                    <strong>Version:</strong> {rootStatus.version}
                  </div>
                )}
                {rootStatus.error && (
                  <div className="text-sm text-red-600">
                    <strong>Error:</strong> {rootStatus.error}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-muted-foreground">No root endpoint data</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Selectors Test */}
      <Card>
        <CardHeader>
          <CardTitle>Selectors Test</CardTitle>
          <CardDescription>Test the central selector components</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Animal Selector</label>
              <AnimalSelector
                value={selectedAnimal}
                onValueChange={setSelectedAnimal}
                placeholder="Select an animal..."
                filters={{ status: "ACTIVE" }}
              />
              {selectedAnimal && (
                <div className="mt-2 text-sm text-muted-foreground">
                  Selected Animal ID: {selectedAnimal}
                </div>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Customer Selector</label>
              <CustomerSelector
                value={selectedCustomer}
                onValueChange={setSelectedCustomer}
                placeholder="Select a customer..."
                filters={{ status: "ACTIVE" }}
              />
              {selectedCustomer && (
                <div className="mt-2 text-sm text-muted-foreground">
                  Selected Customer ID: {selectedCustomer}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* API Data Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Animals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Animals API
              <Badge variant="outline">{animals.length} animals</Badge>
            </CardTitle>
            <CardDescription>Animals from FastAPI backend</CardDescription>
          </CardHeader>
          <CardContent>
            {animals.length > 0 ? (
              <div className="space-y-2">
                {animals.slice(0, 5).map((animal) => (
                  <div key={animal.id} className="p-2 border rounded">
                    <div className="font-medium">{animal.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {animal.species} • {animal.breed} • {animal.sex}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      ID: {animal.animal_id} • Status: {animal.status}
                    </div>
                  </div>
                ))}
                {animals.length > 5 && (
                  <div className="text-sm text-muted-foreground">
                    ... and {animals.length - 5} more animals
                  </div>
                )}
              </div>
            ) : (
              <div className="text-muted-foreground">No animals loaded</div>
            )}
          </CardContent>
        </Card>

        {/* Customers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Customers API
              <Badge variant="outline">{customers.length} customers</Badge>
            </CardTitle>
            <CardDescription>Customers from FastAPI backend</CardDescription>
          </CardHeader>
          <CardContent>
            {customers.length > 0 ? (
              <div className="space-y-2">
                {customers.slice(0, 5).map((customer) => (
                  <div key={customer.id} className="p-2 border rounded">
                    <div className="font-medium">{customer.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {customer.customer_type} • {customer.tier}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {customer.city && `${customer.city}, `}{customer.country}
                    </div>
                  </div>
                ))}
                {customers.length > 5 && (
                  <div className="text-sm text-muted-foreground">
                    ... and {customers.length - 5} more customers
                  </div>
                )}
              </div>
            ) : (
              <div className="text-muted-foreground">No customers loaded</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle>Connection Status</CardTitle>
          <CardDescription>Overall system connectivity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">
                {healthStatus?.status === "healthy" ? "✅" : "❌"}
              </div>
              <div className="text-sm">Backend Health</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {rootStatus ? "✅" : "❌"}
              </div>
              <div className="text-sm">API Root</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {animals.length > 0 ? "✅" : "❌"}
              </div>
              <div className="text-sm">Animals API</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {customers.length > 0 ? "✅" : "❌"}
              </div>
              <div className="text-sm">Customers API</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 
