import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './modules/auth/auth.module'
import { UserModule } from './modules/user/user.module'
import { SessionModule } from './modules/session/session.module'
import { AsrModule } from './modules/asr/asr.module'
import { TranslationModule } from './modules/translation/translation.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    PrismaModule,
    AuthModule,
    UserModule,
    SessionModule,
    AsrModule,
    TranslationModule,
  ],
})
export class AppModule {}
