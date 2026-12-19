import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { LiveEventsService } from '../services/live-events.service';

@ApiTags('final-match')
@Controller('final-match')
export class LiveEventsController extends AbstractController {
  // Este controller solo expone el endpoint del BFF; la logica queda en el service
  constructor(private readonly liveEventsService: LiveEventsService) {
    super();
  }

  @Get('live-events')
  @ApiOperation({ summary: 'Final Match - live events component' })
  @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
  public async getLiveEvents(@Query('lang') lang?: string): Promise<unknown> {
    return this.createOkResponse(await this.liveEventsService.getLiveEvents(lang));
  }
}
