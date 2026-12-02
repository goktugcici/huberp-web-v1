import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import { PrismaService } from '../common/prisma.service.js';
import { getJwtSecret } from './auth.config.js';

interface TokenPayload {
  sub: string;
  username: string;
  role: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  async login(username: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { username } });
    if (!user || !user.active) throw new UnauthorizedException('Invalid credentials');

    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    await this.prisma.auditLog.create({
      data: { userId: user.id, module: 'auth', action: 'LOGIN', entity: 'User', entityId: user.id }
    });

    return this.issueTokens({
      sub: user.id,
      username: user.username,
      role: user.role
    });
  }

  async refresh(refreshToken: string) {
    const payload = await this.jwt.verifyAsync<TokenPayload>(refreshToken, {
      secret: getJwtSecret('JWT_REFRESH_SECRET', 'dev-refresh-secret')
    });

    const candidates = await this.prisma.refreshToken.findMany({
      where: { userId: payload.sub, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    for (const candidate of candidates) {
      if (await argon2.verify(candidate.tokenHash, refreshToken)) {
        return this.issueTokens(payload);
      }
    }

    throw new UnauthorizedException('Invalid refresh token');
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      const tokens = await this.prisma.refreshToken.findMany({ where: { userId, revokedAt: null } });
      for (const token of tokens) {
        if (await argon2.verify(token.tokenHash, refreshToken)) {
          await this.prisma.refreshToken.update({ where: { id: token.id }, data: { revokedAt: new Date() } });
        }
      }
    } else {
      await this.prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
    }

    await this.prisma.auditLog.create({
      data: { userId, module: 'auth', action: 'LOGOUT', entity: 'User', entityId: userId }
    });

    return { ok: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, displayName: true, role: true, active: true }
    });
    if (!user || !user.active) throw new UnauthorizedException('Inactive user');
    return user;
  }

  private async issueTokens(payload: TokenPayload) {
    const accessToken = await this.jwt.signAsync(payload, {
      secret: getJwtSecret('JWT_ACCESS_SECRET', 'dev-access-secret'),
      expiresIn: process.env.JWT_ACCESS_TTL ?? '15m'
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: getJwtSecret('JWT_REFRESH_SECRET', 'dev-refresh-secret'),
      expiresIn: process.env.JWT_REFRESH_TTL ?? '7d'
    });

    await this.prisma.refreshToken.create({
      data: {
        userId: payload.sub,
        tokenHash: await argon2.hash(refreshToken, { type: argon2.argon2id }),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: process.env.JWT_ACCESS_TTL ?? '15m',
      user: {
        id: payload.sub,
        username: payload.username,
        role: payload.role
      }
    };
  }
}
