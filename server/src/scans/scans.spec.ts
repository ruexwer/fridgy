import {
  BadRequestException,
  HttpException,
  UnauthorizedException,
  type ExecutionContext,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { DataSource } from 'typeorm';
import { ScanAnalysisSchema } from '../ai/ai.schemas.js';
import { MockAiService } from '../ai/mock-ai.service.js';
import type { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { StorageService } from '../storage/storage.service.js';
import { createScanSchema } from './scans.dto.js';
import { ScansGuard } from './scans.guard.js';
import { ScansService } from './scans.service.js';

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]).toString('base64');

// Гость не должен трогать БД и диск: любое обращение к ним упадёт
const service = new ScansService(
  new MockAiService(),
  {} as StorageService,
  {} as DataSource,
);

function guard(env: Record<string, string>) {
  return new ScansGuard(
    {} as JwtAuthGuard,
    { get: (key: string) => env[key] } as ConfigService,
  );
}

const anonymous = {
  switchToHttp: () => ({ getRequest: () => ({ headers: {} }) }),
} as ExecutionContext;

describe('ScansService', () => {
  it('analyzes a guest scan without saving anything', async () => {
    const result = await service.scan(
      { image: JPEG, mediaType: 'image/jpeg' },
      null,
    );
    expect(result.scanId).toBeNull();
    expect(ScanAnalysisSchema.safeParse(result).success).toBe(true);
  });

  it('rejects data that does not match the declared image type', async () => {
    await expect(
      service.scan({ image: JPEG, mediaType: 'image/png' }, null),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a data URL instead of plain base64', () => {
    expect(
      createScanSchema.safeParse({
        image: `data:image/jpeg;base64,${JPEG}`,
        mediaType: 'image/jpeg',
      }).success,
    ).toBe(false);
  });
});

describe('ScansGuard', () => {
  it('rejects requests without a token by default', () => {
    expect(() => guard({}).canActivate(anonymous)).toThrow(
      UnauthorizedException,
    );
  });

  it('limits guests when guest access is enabled', () => {
    const allowing = guard({ SCANS_ALLOW_GUEST: 'true' });
    for (let i = 0; i < 30; i++) {
      expect(allowing.canActivate(anonymous)).toBe(true);
    }
    expect(() => allowing.canActivate(anonymous)).toThrow(HttpException);
  });
});
