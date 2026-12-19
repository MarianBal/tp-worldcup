import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { MatchesService } from '../services/matches.service';

@ApiTags('world-cup')
@Controller('world-cup')
export class MatchesController extends AbstractController {
  constructor(private readonly matchesService: MatchesService) {
    super();
  }

  @Get('matches')
  @ApiOperation({ summary: 'World Cup - match details' })
  @ApiQuery({
    name: 'stage',
    required: false,
    description: 'Filtro opcional por fase del mundial',
    example: 'GROUP_STAGE',
    enum: ['GROUP_STAGE', 'ROUND_OF_32','ROUND_OF_16', 'QUARTER_FINALS', 'SEMI_FINALS', 'THIRD_PLACE', 'FINAL'],
  })
  public async getMatches(@Query('stage') stage?: string): Promise<unknown> {
    return this.createOkResponse(
      await this.matchesService.getMatches(stage),
    );
  }
}