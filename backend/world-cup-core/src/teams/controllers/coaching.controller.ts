import { Controller, Get, Post, Body, UsePipes, ValidationPipe } from '@nestjs/common';
import {
  ApiOperation,
  ApiTags,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiInternalServerErrorResponse,
} from '@nestjs/swagger';

import { AbstractController } from '../../basic/abstract.controller';
import { CoachingService } from '../services/coaching.service';

import {
  UpdateStrategyRequest,
  UpdateFormationRequest,
  ResetTeamTacticsRequest,
} from './request/coaching-query.request';

@ApiTags('my-team')
@Controller('my-team')
@UsePipes(new ValidationPipe({ whitelist: true }))
export class CoachingController extends AbstractController {
  /** Exposes coaching endpoints and delegates logic to CoachingService. */
  constructor(private readonly coachingService: CoachingService) {
    super();
  }

  /** Returns full coaching + tactics data for the selected team */
  @Get('coaching')
  @ApiOperation({ summary: 'My Team - Coaching component' })
  @ApiNotFoundResponse({ description: 'Team not found' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  public async getCoaching(): Promise<unknown> {
    return this.createOkResponse(await this.coachingService.getCoaching());
  }

  /** Saves team strategy selected by the user */
  @Post('coaching/strategy')
  @ApiOperation({ summary: 'Update team strategy' })
  @ApiBadRequestResponse({ description: 'Invalid strategy' })
  @ApiNotFoundResponse({ description: 'Team not found' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  public async updateStrategy(@Body() request: UpdateStrategyRequest): Promise<unknown> {
    return this.createOkResponse(
      await this.coachingService.updateStrategy(request.strategy),
    );
  }

  /** Saves team formation selected by the user */
  @Post('coaching/formation')
  @ApiOperation({ summary: 'Update team formation' })
  @ApiBadRequestResponse({ description: 'Invalid formation' })
  @ApiNotFoundResponse({ description: 'Team not found' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  public async updateFormation(@Body() request: UpdateFormationRequest): Promise<unknown> {
    return this.createOkResponse(
      await this.coachingService.updateFormation(request.formation),
    );
  }

  /** Restores default tactics for the team */
  @Post('coaching/reset')
  @ApiOperation({ summary: 'Restore default tactics' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiNotFoundResponse({ description: 'Team not found' })
  @ApiInternalServerErrorResponse({ description: 'Unexpected error' })
  public async resetTeamTactics(@Body() _request: ResetTeamTacticsRequest): Promise<unknown> {
    return this.createOkResponse(
      await this.coachingService.resetTeamTactics(),
    );
  }

}