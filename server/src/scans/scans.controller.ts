import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import type { z } from 'zod';
import { createScanSchema, moreRecipesSchema } from './scans.dto.js';
import { ScansGuard } from './scans.guard.js';
import { ScansService } from './scans.service.js';

type MaybeAuthenticatedRequest = Request & { user?: { id: string } };

@Controller('scans')
@UseGuards(ScansGuard)
export class ScansController {
  constructor(private readonly scansService: ScansService) {}

  @Post()
  create(@Body() body: unknown, @Req() request: MaybeAuthenticatedRequest) {
    return this.scansService.scan(
      parse(createScanSchema, body),
      request.user?.id ?? null,
    );
  }

  @Post('recipes')
  moreRecipes(
    @Body() body: unknown,
    @Req() request: MaybeAuthenticatedRequest,
  ) {
    return this.scansService.moreRecipes(
      parse(moreRecipesSchema, body),
      request.user?.id ?? null,
    );
  }
}

function parse<T extends z.ZodType>(schema: T, body: unknown): z.infer<T> {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new BadRequestException({
      message: 'Validation failed',
      errors: result.error.issues,
    });
  }
  return result.data;
}
