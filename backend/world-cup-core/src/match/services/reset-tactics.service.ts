import { Injectable } from '@nestjs/common';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';

@Injectable()
export class ResetTacticsService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
  ) {}

  async resetTeamTactics(teamId: string) {
    return this.worldCupFeatureApiService.resetTeamTactics(teamId);
  }
}