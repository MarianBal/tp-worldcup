import { Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ResetTacticsService } from '../services/reset-tactics.service';
import { AdminService } from '../../admin/admin.service';

@ApiTags('match')
@Controller('match')
export class ResetTacticsController {
  constructor(
    private readonly resetTacticsService: ResetTacticsService,
    private readonly adminService: AdminService,
  ) {}

  @Post('reset-team-tactics')
  async resetTeamTactics() {
    const teamId = this.adminService.getCurrentTeamId();
    return this.resetTacticsService.resetTeamTactics(teamId);
  }
}
