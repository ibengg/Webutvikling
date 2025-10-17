// backend/src/controllers/authController.ts
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-this";

console.info("🔐 Auth Controller Initialized");
console.info("   Test user: test@example.com");
console.info("   Test password: Test1234!");

export const authController = {
  // Login endpoint
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      console.info("Login attempt:", { email });

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          error: "Email and password are required",
        });
      }

      // Find user in mock database
      const user = await prisma.user.findUnique({
        where: {
          email: email.toLowerCase(),
        },
      });

      if (!user) {
        console.info("User not found:", email);
        return res.status(401).json({
          error: "Invalid email or password",
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      console.info("Password verification:", { isValid: isValidPassword });

      if (!isValidPassword) {
        return res.status(401).json({
          error: "Invalid email or password",
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email,
        },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      console.info("Login successful for:", email);

      // Return success response
      return res.json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          createdAt: user.createdAt,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({
        error: "Internal server error",
      });
    }
  },

  // Register endpoint
  async register(req: Request, res: Response) {
    try {
      const { email, password, name } = req.body;

      console.info("Registration attempt:", { email, name });

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          error: "Email and password are required",
        });
      }

      // Validate password strength
      const passwordValidation = validatePassword(password);
      if (passwordValidation !== null) {
        return res.status(400).json({
          error: passwordValidation,
        });
      }

      const normalizedEmail = email.toLowerCase();

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (existingUser) {
        console.info("User already exists:", email);
        return res.status(409).json({
          error: "User with this email already exists",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create new user (mock)
      const newUser = await prisma.user.create({
        data: {
          email: normalizedEmail,
          password: hashedPassword,
          name: name || email.split("@")[0],
        },
      });

      console.info("New user registered:", {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
      });

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: newUser.id,
          email: newUser.email,
        },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      // Return success response
      return res.status(201).json({
        success: true,
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
        },
      });
    } catch (error) {
      console.error("Register error:", error);
      return res.status(500).json({
        error: "Internal server error",
      });
    }
  },

  // Verify token endpoint (optional, for checking auth status)
  async verify(req: Request, res: Response) {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
          error: "No token provided",
        });
      }

      const token = authHeader.substring(7);

      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;

        const user = await prisma.user.findUnique({
          where: { id: decoded.userId },
        });

        if (!user) {
          return res.status(401).json({
            error: "Invalid token - user not found",
          });
        }

        return res.json({
          success: true,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            createdAt: user.createdAt,
          },
        });
      } catch (error) {
        console.error("error:", error);
        return res.status(401).json({
          error: "Invalid or expired token",
        });
      }
    } catch (error) {
      console.error("Verify error:", error);
      return res.status(500).json({
        error: "Internal server error",
      });
    }
  },

  async profile(req: Request, res: Response) {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
          error: "No token provided",
        });
      }

      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, JWT_SECRET) as any;

      // Get user with movie counts
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        include: {
          _count: {
            select: {
              movies: true,
            },
          },
          movies: {
            take: 5,
            orderBy: { createdAt: "desc" },
            include: {
              movie: true,
            },
          },
        },
      });

      if (!user) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      // Count movies by status
      const movieStats = await prisma.userMovie.groupBy({
        by: ["status"],
        where: { userId: user.id },
        _count: true,
      });

      const stats = {
        watched: movieStats.find((s) => s.status === "WATCHED")?._count || 0,
        wishlist: movieStats.find((s) => s.status === "WISHLIST")?._count || 0,
      };

      return res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          createdAt: user.createdAt,
          totalMovies: user._count.movies,
        },
        stats,
        recentMovies: user.movies.map((um) => ({
          tmdbId: um.movie.tmdbId,
          title: um.movie.title,
          status: um.status,
          addedAt: um.createdAt,
        })),
      });
    } catch (error) {
      console.error("Profile error:", error);

      if (error instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({
          error: "Invalid token",
        });
      }

      return res.status(500).json({
        error: "Internal server error",
      });
    }
  },
};

// Password validation helper matches our frontend
function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters long";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter";
  }
  if (!/[\d!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return "Password must contain at least one number or special character";
  }
  return null;
}
