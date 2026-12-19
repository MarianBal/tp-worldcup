import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PlayFinalService } from '../services/play-final.service';
import { PlayFinalRequest } from '../request/play-final.request';
import { AbstractController } from '../../basic/abstract.controller';

@ApiTags('final-match')
@Controller('final-match')
export class PlayFinalController extends AbstractController {
  constructor(private readonly playFinalService: PlayFinalService) {
    super();
  };

  @Post('start-final')
  @ApiOperation({ summary: 'Final Match - start or return active final' })
  public async startFinal(): Promise<unknown> {
    return this.createOkResponse(await this.playFinalService.startFinal());
  };

  @Post('play')
  @ApiOperation({ summary: 'Play one turn in the final match' })
  @ApiBody({ type: PlayFinalRequest })
  public async playTurn(@Body() body: PlayFinalRequest): Promise<unknown> {
    return this.createOkResponse(await this.playFinalService.playTurn(body));
  };
};
