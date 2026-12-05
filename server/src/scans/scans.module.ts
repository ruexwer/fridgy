import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { ScansController } from './scans.controller.js';
import { ScansGuard } from './scans.guard.js';
import { ScansService } from './scans.service.js';

@Module({
  imports: [AiModule, AuthModule],
  controllers: [ScansController],
  providers: [ScansService, ScansGuard],
})
export class ScansModule {}
