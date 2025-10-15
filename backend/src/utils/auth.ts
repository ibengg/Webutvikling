// backend/src/utils/auth.ts
import jwt from 'jsonwebtoken';
import { prisma } from '../db/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
}

export async function getUserFromToken(token: string | undefined): Promise<AuthUser | null> {
  if (!token) {
    console.log('[Auth] No token provided');
    return null;
  }

  try {
    // Remove "Bearer " prefix if present
    const cleanToken = token.replace('Bearer ', '');
    
    console.log('[Auth] Verifying token...');
    
    // Verify and decode token
    const decoded = jwt.verify(cleanToken, JWT_SECRET) as any;
    
    console.log('[Auth] Token valid, userId:', decoded.userId);
    
    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true
      }
    });
    
    if (user) {
      console.log('[Auth] User found:', user.email);
    } else {
      console.log('[Auth] User not found for id:', decoded.userId);
    }
    
    return user;
  } catch (error) {
    if (error instanceof Error) {
      console.error('[Auth] Token verification failed:', error.message);
    } else {
    console.error('[Auth] Token verification failed:', error);
    }
    return null;
  }
}

// Helper for GraphQL resolvers to check if user is authenticated
export function requireAuth(user: AuthUser | null): AuthUser {
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}
