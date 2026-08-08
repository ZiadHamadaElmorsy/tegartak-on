import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { supabase } from '@tegartkon/database';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  private readonly prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * Register a new merchant.
   * Creates the Supabase auth user, then upserts the Merchant profile record
   * (linked by email) so the dashboard can resolve the merchant.
   */
  async register(dto: RegisterDto) {
    const { email, password, name } = dto;

    // 1. Create the Supabase auth user
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role: 'merchant',
        },
      },
    });

    if (error) {
      // Map common Supabase errors to HTTP-friendly responses
      if (error.message.toLowerCase().includes('already registered')) {
        throw new ConflictException('An account with this email already exists');
      }
      throw new UnauthorizedException(error.message);
    }

    const authUser = data.user;
    if (!authUser) {
      throw new UnauthorizedException('Registration failed. Please try again.');
    }

    // 2. Create (or update) the Merchant profile record in our database
    const merchant = await this.prisma.merchant.upsert({
      where: { email },
      update: { name },
      create: {
        email,
        name,
        // Password is stored in Supabase Auth; keep the DB field null for
        // OAuth/email users alike. We never store plaintext passwords.
        password: null,
      },
    });

    return {
      user: {
        id: merchant.id,
        email: merchant.email,
        name: merchant.name,
      },
      session: data.session,
    };
  }

  /**
   * Login a merchant with email + password.
   * Returns the Supabase session (access_token, refresh_token) plus the
   * merchant profile.
   */
  async login(dto: LoginDto) {
    const { email, password } = dto;

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const authUser = data.user;
    if (!authUser) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const merchant = await this.prisma.merchant.findUnique({
      where: { email: authUser.email! },
    });

    return {
      user: {
        id: merchant?.id ?? authUser.id,
        email: authUser.email,
        name: merchant?.name ?? authUser.user_metadata?.name ?? '',
      },
      session: data.session,
    };
  }

  /**
   * Get the current merchant from a valid Supabase access token.
   * Used by the /auth/me endpoint and the auth guard.
   */
  async getCurrentUser(accessToken: string) {
    const { data, error } = await supabase.auth.getUser(accessToken);

    if (error || !data.user) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const authUser = data.user;

    const merchant = await this.prisma.merchant.findUnique({
      where: { email: authUser.email! },
    });

    if (!merchant) {
      // The auth user exists but has no merchant profile yet.
      // This can happen for OAuth users who haven't completed onboarding.
      throw new NotFoundException('Merchant profile not found');
    }

    return {
      id: merchant.id,
      email: merchant.email,
      name: merchant.name,
      createdAt: merchant.createdAt,
    };
  }
}
