// backend/src/controllers/authController.ts

import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Generate fresh hash for testing
const testPassword = 'Test1234!';
const testPasswordHash = bcrypt.hashSync(testPassword, 10);

// Mock users database (later replace with Prisma)
const mockUsers = [
  {
    id: '1',
    email: 'test@example.com',
    password: testPasswordHash, // Now properly hashed "Test1234!"
    name: 'Test User'
  }
];

// JWT secret (move to env variable later)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Log for debugging (remove in production)
console.log('🔐 Auth Controller Initialized');
console.log('   Test user: test@example.com');
console.log('   Test password: Test1234!');
console.log('   Current mock users:', mockUsers.length);

export const authController = {
  // Test endpoint to verify auth is working
  async test(req: Request, res: Response) {
    return res.json({
      status: 'Auth controller is working!',
      mockUsers: mockUsers.map(u => ({
        id: u.id,
        email: u.email,
        name: u.name
      })),
      testCredentials: {
        email: 'test@example.com',
        password: 'Test1234!',
        note: 'Use these credentials to test login'
      }
    });
  },

  // Login endpoint
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      console.log('Login attempt:', { email, passwordLength: password?.length });

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          error: 'Email and password are required'
        });
      }

      // Find user in mock database
      const user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user) {
        console.log('User not found:', email);
        return res.status(401).json({
          error: 'Invalid email or password'
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      console.log('Password verification:', { isValid: isValidPassword });
      
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'Invalid email or password'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email 
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      console.log('Login successful for:', email);

      // Return success response
      return res.json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({
        error: 'Internal server error'
      });
    }
  },

  // Register endpoint
  async register(req: Request, res: Response) {
    try {
      const { email, password, name } = req.body;

      console.log('Registration attempt:', { email, name, passwordLength: password?.length });

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          error: 'Email and password are required'
        });
      }

      // Validate password strength
      const passwordValidation = validatePassword(password);
      if (passwordValidation !== null) {
        return res.status(400).json({
          error: passwordValidation
        });
      }

      // Check if user already exists
      const existingUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        console.log('User already exists:', email);
        return res.status(409).json({
          error: 'User with this email already exists'
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create new user (mock)
      const newUser = {
        id: String(mockUsers.length + 1),
        email,
        password: hashedPassword,
        name: name || email.split('@')[0]
      };

      // Add to mock database
      mockUsers.push(newUser);
      console.log('New user registered:', { id: newUser.id, email: newUser.email, name: newUser.name });
      console.log('Total users now:', mockUsers.length);

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: newUser.id, 
          email: newUser.email 
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Return success response
      return res.status(201).json({
        success: true,
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name
        }
      });

    } catch (error) {
      console.error('Register error:', error);
      return res.status(500).json({
        error: 'Internal server error'
      });
    }
  },

  // Verify token endpoint (optional, for checking auth status)
  async verify(req: Request, res: Response) {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          error: 'No token provided'
        });
      }

      const token = authHeader.substring(7);
      
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        const user = mockUsers.find(u => u.id === decoded.userId);
        
        if (!user) {
          return res.status(401).json({
            error: 'Invalid token'
          });
        }

        return res.json({
          success: true,
          user: {
            id: user.id,
            email: user.email,
            name: user.name
          }
        });
      } catch (error) {
        return res.status(401).json({
          error: 'Invalid or expired token'
        });
      }

    } catch (error) {
      console.error('Verify error:', error);
      return res.status(500).json({
        error: 'Internal server error'
      });
    }
  },

  // List all mock users (for debugging - remove in production!)
  async listUsers(req: Request, res: Response) {
    return res.json({
      users: mockUsers.map(u => ({
        id: u.id,
        email: u.email,
        name: u.name,
        // Don't send password hash even for debugging
      })),
      total: mockUsers.length
    });
  }
};

// Password validation helper (matches your frontend validation)
function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/[\d!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return 'Password must contain at least one number or special character';
  }
  return null;
}
