import { IsEmail, IsString, MinLength, MaxLength, Matches, IsOptional } from 'class-validator'

export class LoginDto {
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email!: string

  @IsString()
  @MinLength(1, { message: '密码不能为空' })
  password!: string

  @IsOptional()
  rememberMe?: boolean
}

export class RegisterDto {
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  @MaxLength(255)
  email!: string

  @IsString()
  @MinLength(8, { message: '密码至少 8 位' })
  @MaxLength(64, { message: '密码不能超过 64 位' })
  @Matches(/^(?=.*[a-zA-Z])(?=.*\d)/, {
    message: '密码必须包含字母和数字',
  })
  password!: string
}

export class ForgotPasswordDto {
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email!: string
}

export class ResetPasswordDto {
  @IsString()
  token!: string

  @IsString()
  @MinLength(8, { message: '密码至少 8 位' })
  @MaxLength(64, { message: '密码不能超过 64 位' })
  @Matches(/^(?=.*[a-zA-Z])(?=.*\d)/, {
    message: '密码必须包含字母和数字',
  })
  newPassword!: string
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: '昵称至少 2 个字符' })
  @MaxLength(20, { message: '昵称不能超过 20 个字符' })
  nickname?: string
}
