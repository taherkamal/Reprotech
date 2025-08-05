import { User, UserRole, LoginCredentials, RegisterData, AuthResponse } from './types';

// Mock user database
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@reprotech.com',
    name: 'Admin User',
    role: UserRole.ADMIN,
    createdAt: '2024-01-01T00:00:00Z',
    lastLogin: '2024-01-15T10:30:00Z'
  },
  {
    id: '2', 
    email: 'vet@reprotech.com',
    name: 'Dr. Sarah Johnson',
    role: UserRole.VETERINARIAN,
    createdAt: '2024-01-02T00:00:00Z',
    lastLogin: '2024-01-15T09:15:00Z'
  },
  {
    id: '3',
    email: 'lab@reprotech.com', 
    name: 'Lab Technician',
    role: UserRole.LAB_TECHNICIAN,
    createdAt: '2024-01-03T00:00:00Z',
    lastLogin: '2024-01-15T08:45:00Z'
  },
  {
    id: '4',
    email: 'customer@reprotech.com',
    name: 'Customer User',
    role: UserRole.CUSTOMER,
    createdAt: '2024-01-04T00:00:00Z',
    lastLogin: '2024-01-14T16:20:00Z'
  }
];

// Mock password database (in real app, passwords would be hashed)
const mockPasswords: Record<string, string> = {
  'admin@reprotech.com': 'admin123',
  'vet@reprotech.com': 'vet123', 
  'lab@reprotech.com': 'lab123',
  'customer@reprotech.com': 'customer123'
};

// Generate mock JWT token
const generateMockToken = (userId: string, role: UserRole): string => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    sub: userId,
    role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  }));
  const signature = btoa(`mock-signature-${userId}-${role}`);
  return `${header}.${payload}.${signature}`;
};

// Simulate network delay
const delay = (ms: number = 800) => new Promise(resolve => setTimeout(resolve, ms));

export const mockAuthApi = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    await delay();
    
    const { email, password } = credentials;
    
    // Find user by email
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      throw new Error('Invalid email or password');
    }
    
    // Check password
    if (mockPasswords[email] !== password) {
      throw new Error('Invalid email or password');
    }
    
    // Update last login
    user.lastLogin = new Date().toISOString();
    
    // Generate token
    const token = generateMockToken(user.id, user.role);
    
    return {
      user,
      token,
      expiresIn: 24 * 60 * 60 // 24 hours in seconds
    };
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    await delay();
    
    const { email, password, confirmPassword, name, role = UserRole.CUSTOMER } = data;
    
    // Validate passwords match
    if (password !== confirmPassword) {
      throw new Error('Passwords do not match');
    }
    
    // Check if user already exists
    if (mockUsers.find(u => u.email === email)) {
      throw new Error('User with this email already exists');
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }
    
    // Validate password strength
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    
    // Create new user
    const newUser: User = {
      id: (mockUsers.length + 1).toString(),
      email,
      name,
      role,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString()
    };
    
    // Add to mock database
    mockUsers.push(newUser);
    mockPasswords[email] = password;
    
    // Generate token
    const token = generateMockToken(newUser.id, newUser.role);
    
    return {
      user: newUser,
      token,
      expiresIn: 24 * 60 * 60 // 24 hours in seconds
    };
  },

  async validateToken(token: string): Promise<User | null> {
    await delay(200);
    
    try {
      // Decode mock JWT token
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }
      
      const payload = JSON.parse(atob(parts[1]));
      
      // Check if token is expired
      if (payload.exp < Math.floor(Date.now() / 1000)) {
        return null;
      }
      
      // Find user by ID
      const user = mockUsers.find(u => u.id === payload.sub);
      return user || null;
    } catch {
      return null;
    }
  },

  async refreshToken(token: string): Promise<AuthResponse> {
    await delay(300);
    
    const user = await this.validateToken(token);
    if (!user) {
      throw new Error('Invalid token');
    }
    
    const newToken = generateMockToken(user.id, user.role);
    
    return {
      user,
      token: newToken,
      expiresIn: 24 * 60 * 60
    };
  },

  async updateProfile(userId: string, updates: Partial<User>): Promise<User> {
    await delay();
    
    const userIndex = mockUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    // Update user (excluding sensitive fields)
    const { id, createdAt, ...allowedUpdates } = updates;
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...allowedUpdates };
    
    return mockUsers[userIndex];
  }
}; 