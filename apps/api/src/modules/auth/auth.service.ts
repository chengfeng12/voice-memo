import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import * as bcrypt from 'bcryptjs'
import { randomBytes, createHash } from 'crypto'
import { PrismaService } from '../../prisma/prisma.service'
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto } from '@voice-memo/shared'

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  // ============================================================
  // 注册
  // ============================================================
  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    })
    if (existing) {
      throw new ConflictException({ code: 40900, message: '该邮箱已被注册' })
    }

    const passwordHash = await bcrypt.hash(dto.password, 12)
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash,
        nickname: dto.email.split('@')[0],
      },
    })

    const accessToken = this.generateAccessToken(user.id, user.email)
    const refreshToken = await this.generateRefreshToken(user.id)

    return {
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt.toISOString(),
      },
      accessToken,
      expiresIn: Number(this.config.get('JWT_ACCESS_EXPIRES_IN', 7200)),
      refreshToken,
    }
  }

  // ============================================================
  // 登录
  // ============================================================
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    })

    if (!user) {
      throw new UnauthorizedException({ code: 40101, message: '邮箱或密码错误' })
    }

    if (user.status === 'deactivated') {
      throw new UnauthorizedException({ code: 40103, message: '该账号已被注销' })
    }

    // 检查是否被锁定
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainMinutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000)
      throw new UnauthorizedException({
        code: 40102,
        message: `账号已被临时锁定，请 ${remainMinutes} 分钟后再试`,
      })
    }

    // 验证密码
    const isValid = await bcrypt.compare(dto.password, user.passwordHash)
    if (!isValid) {
      const attempts = user.loginAttempts + 1
      const updates: Record<string, unknown> = { loginAttempts: attempts }

      if (attempts >= 5) {
        updates.lockedUntil = new Date(Date.now() + 15 * 60 * 1000)
      }

      await this.prisma.user.update({ where: { id: user.id }, data: updates })

      throw new UnauthorizedException({ code: 40101, message: '邮箱或密码错误' })
    }

    // 登录成功：重置锁定状态
    await this.prisma.user.update({
      where: { id: user.id },
      data: { loginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
    })

    const accessToken = this.generateAccessToken(user.id, user.email)
    const refreshExpiresIn = dto.rememberMe
      ? 30 * 24 * 60 * 60
      : Number(this.config.get('JWT_REFRESH_EXPIRES_IN', 604800))

    const refreshToken = await this.generateRefreshToken(user.id, refreshExpiresIn)

    return {
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
      },
      accessToken,
      expiresIn: Number(this.config.get('JWT_ACCESS_EXPIRES_IN', 7200)),
      refreshToken,
      refreshExpiresIn,
    }
  }

  // ============================================================
  // 刷新 Token
  // ============================================================
  async refresh(oldRefreshToken: string) {
    const tokenHash = this.hashToken(oldRefreshToken)
    const tokenRecord = await this.prisma.refreshToken.findFirst({
      where: { tokenHash, revokedAt: null },
    })

    if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException({ code: 40100, message: '登录已过期，请重新登录' })
    }

    // 吊销旧 Token（滚动刷新）
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() },
    })

    const user = await this.prisma.user.findUnique({ where: { id: tokenRecord.userId } })
    if (!user || user.status === 'deactivated') {
      throw new UnauthorizedException({ code: 40100, message: '登录已过期，请重新登录' })
    }

    const accessToken = this.generateAccessToken(user.id, user.email)
    const expiresIn = Math.floor((tokenRecord.expiresAt.getTime() - Date.now()) / 1000)
    const newRefreshToken = await this.generateRefreshToken(user.id, expiresIn)

    return {
      accessToken,
      expiresIn: Number(this.config.get('JWT_ACCESS_EXPIRES_IN', 7200)),
      refreshToken: newRefreshToken,
    }
  }

  // ============================================================
  // 登出
  // ============================================================
  async logout(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken)
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    })
  }

  // ============================================================
  // 忘记密码（发送重置邮件）
  // ============================================================
  async forgotPassword(dto: ForgotPasswordDto) {
    // 不暴露邮箱是否存在，统一返回成功
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    })
    if (!user) return

    const resetToken = randomBytes(32).toString('hex')
    const resetTokenHash = this.hashToken(resetToken)

    await this.prisma.passwordReset.create({
      data: {
        userId: user.id,
        resetTokenHash,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    })

    // TODO: 发送重置邮件（含 resetToken）
    console.log(`📧 Password reset token for ${dto.email}: ${resetToken}`)
  }

  // ============================================================
  // 重置密码
  // ============================================================
  async resetPassword(dto: ResetPasswordDto) {
    const resetTokenHash = this.hashToken(dto.token)
    const reset = await this.prisma.passwordReset.findFirst({
      where: { resetTokenHash, usedAt: null },
    })

    if (!reset || reset.expiresAt < new Date()) {
      throw new UnauthorizedException({ code: 40001, message: '重置链接已过期或无效' })
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12)

    // 更新密码 + 标记重置 Token 已使用 + 吊销所有 Refresh Token
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: reset.userId },
        data: { passwordHash },
      }),
      this.prisma.passwordReset.update({
        where: { id: reset.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: reset.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ])
  }

  // ============================================================
  // 内部工具方法
  // ============================================================
  private generateAccessToken(userId: string, email: string): string {
    return this.jwtService.sign(
      { sub: userId, email },
      { expiresIn: this.config.get('JWT_ACCESS_EXPIRES_IN', '7200s') },
    )
  }

  private async generateRefreshToken(userId: string, expiresInSeconds?: number): Promise<string> {
    const rawToken = randomBytes(48).toString('hex')
    const tokenHash = this.hashToken(rawToken)
    const expiresIn = expiresInSeconds ?? Number(this.config.get('JWT_REFRESH_EXPIRES_IN', 604800))

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt: new Date(Date.now() + expiresIn * 1000),
      },
    })

    return rawToken
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex')
  }
}
