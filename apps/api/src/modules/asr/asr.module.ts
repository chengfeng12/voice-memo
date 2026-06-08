import { Module } from '@nestjs/common'
import { AsrGateway } from './asr.gateway'
import { AsrService } from './asr.service'
import { AuthModule } from '../auth/auth.module'
import { TranslationModule } from '../translation/translation.module'

@Module({
  imports: [AuthModule, TranslationModule],
  providers: [AsrGateway, AsrService],
})
export class AsrModule {}
