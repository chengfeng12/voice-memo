import { Controller, Post, Get, Body, Req, Res, UseGuards, HttpCode } from '@nestjs/common'
import { Request, Response } from 'express'
import { AuthService } from './auth.service'
import { Public } from '../../common/guards/jwt-auth.guard'
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto } from '@voice-memo/shared'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.register(dto)
    this.setRefreshCookie(res, result.refreshToken)
    return {
      user: result.user,
      accessToken: result.accessToken,
      expiresIn: result.expiresIn,
    }
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.login(dto)
    this.setRefreshCookie(res, result.refreshToken, result.refreshExpiresIn)
    return {
      user: result.user,
      accessToken: result.accessToken,
      expiresIn: result.expiresIn,
    }
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const oldToken = req.cookies?.refresh_token
    if (!oldToken) {
      return { code: 40100, message: '登录已过期，请重新登录' }
    }
    const result = await this.authService.refresh(oldToken)
    this.setRefreshCookie(res, result.refreshToken)
    return {
      accessToken: result.accessToken,
      expiresIn: result.expiresIn,
    }
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.refresh_token
    if (token) {
      await this.authService.logout(token)
    }
    res.clearCookie('refresh_token', { path: '/api/auth' })
    return { message: '已登出' }
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.authService.forgotPassword(dto)
    return { message: '如果该邮箱已注册，重置链接已发送至你的邮箱' }
  }

  @Public()
  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.authService.resetPassword(dto)
    return { message: '密码重置成功，请使用新密码登录' }
  }

  private setRefreshCookie(res: Response, token: string, maxAgeSeconds?: number) {
    const maxAge = maxAgeSeconds ?? 7 * 24 * 60 * 60
    res.cookie('refresh_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth',
      maxAge: maxAge * 1000,
    })
  }
}
