import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { BasicModule } from '../basic/basic.module';
import { LiveEventsController } from './controllers/live-events.controller';
import { PlayFinalController } from './controllers/play-final.controller';
import { TeamStateController } from './controllers/team-state.controller';
import { LiveEventsService } from './services/live-events.service';
import { PlayFinalService } from './services/play-final.service';
import { TeamStateService } from './services/team-state.service';
import { ResetTacticsController } from './controllers/reset-tactics.controller';
import { ResetTacticsService } from './services/reset-tactics.service';

@Module({
  imports: [AdminModule, BasicModule],
  controllers: [TeamStateController, LiveEventsController, PlayFinalController, ResetTacticsController],
  providers: [TeamStateService, LiveEventsService, PlayFinalService,ResetTacticsService],
})
export class MatchModule {}
