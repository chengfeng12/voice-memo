import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common'
import { UserService } from './user.service'
import { CurrentUser } from '../../common/decorators/current-user.decorator'
import { UpdateProfileDto } from '@voice-memo/shared'

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('profile')
  async getProfile(@CurrentUser('id') userId: string) {
    return this.userService.getProfile(userId)
  }

  @Patch('profile')
  async updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.userService.updateProfile(userId, dto)
  }
}
