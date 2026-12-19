import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JourneyService } from '../services/journey.service';
import { AbstractController } from 'src/basic/abstract.controller';

@ApiTags('world-cup')
@Controller('world-cup')
export class JourneyController extends AbstractController{
  constructor(private readonly journeyService: JourneyService) {
    super();
  }

  @Get('team-journey')
  @ApiOperation({ summary: 'Get the full world cup journey for the configured team' })
  @ApiQuery({ name: 'lang', required: false, description: 'Response language (es, en)' })
  public async getTeamJourney(@Query('lang') lang?: string): Promise<unknown> {
    return this.createOkResponse(await this.journeyService.getJourney(lang));
  }
}