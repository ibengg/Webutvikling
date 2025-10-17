// backend/src/resolvers/AuthResolver.ts

import {
  Resolver,
  Mutation,
  Arg,
  Query,
  Ctx,
  ObjectType,
  Field,
  ID,
} from "type-graphql";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-this";

// Define GraphQL types for auth
@ObjectType()
class User {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  email!: string;

  @Field(() => String, { nullable: true })
  name?: string | null;

  @Field(() => Date)
  createdAt!: Date;
}

@ObjectType()
class AuthResponse {
  @Field(() => Boolean)
  success!: boolean;

  @Field(() => String)
  token!: string;

  @Field(() => User)
  user!: User;
}

@Resolver()
export class AuthResolver {
  @Mutation(() => AuthResponse, { description: "User login" })
  async login(
    @Arg("email", () => String) email: string,
    @Arg("password", () => String) password: string,
  ): Promise<AuthResponse> {
    console.info("GraphQL Login attempt:", { email });

    // Validate input
    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new Error("Invalid email or password");
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      throw new Error("Invalid email or password");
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

    return {
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
    };
  }

  @Mutation(() => AuthResponse, { description: "User registration" })
  async register(
    @Arg("email", () => String) email: string,
    @Arg("password", () => String) password: string,
    @Arg("name", () => String, { nullable: true }) name?: string,
  ): Promise<AuthResponse> {
    console.info("GraphQL Registration attempt:", { email, name });

    // Validate input
    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    // Validate password strength
    const passwordValidation = this.validatePassword(password);
    if (passwordValidation !== null) {
      throw new Error(passwordValidation);
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase();

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user in database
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

    return {
      success: true,
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        createdAt: newUser.createdAt,
      },
    };
  }

  @Query(() => User, {
    nullable: true,
    description: "Get current user from token",
  })
  async me(@Ctx() ctx: any): Promise<User | null> {
    // This uses the user from context (already authenticated via JWT)
    if (!ctx.user) {
      return null;
    }

    // Return full user data
    const user = await prisma.user.findUnique({
      where: { id: ctx.user.id },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
    };
  }

  @Query(() => AuthResponse, { description: "Verify token and get user" })
  async verifyToken(
    @Arg("token", () => String) token: string,
  ): Promise<AuthResponse> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user) {
        throw new Error("Invalid token - user not found");
      }

      return {
        success: true,
        token, // Return same token if still valid
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          createdAt: user.createdAt,
        },
      };
    } catch (error) {
      throw new Error("Invalid or expired token" + error);
    }
  }

  // Password validation helper
  private validatePassword(password: string): string | null {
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
}
