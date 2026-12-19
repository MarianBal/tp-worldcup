import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger'; 

import { RivalsService } from '../services/rivals.service'; 

@ApiTags('my-team') 
@Controller('my-team') 
export class RivalsController {
  constructor(private readonly rivalsService: RivalsService) {}

  @ApiOperation({ summary: 'Obtener los rivales históricos del equipo' }) 
  @Get('rivals') // Verbo HTTP 
  async getRivals() {
    return this.rivalsService.getHistoricalRivals();
  }
}