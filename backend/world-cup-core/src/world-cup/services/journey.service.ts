import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import { JourneyApiResponse } from './model/journey-api.interface';
import {
  JourneyMatchViewModel,
  JourneyScreenModel,
  STAGE_LABELS,
} from './model/journey-view-model';

const JOURNEY_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_JOURNEY_UNAVAILABLE,
    message: 'Journey data for the selected team was not found...',
  },
  [HttpStatus.CONFLICT]: {
  messageCode: WorldCupCoreErrorCode.WC_JOURNEY_UNAVAILABLE,
  message: 'Journey is not available right now. Try again in a moment.',
  },
};

const JOURNEY_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  statusCode: HttpStatus.BAD_GATEWAY,
  messageCode: WorldCupCoreErrorCode.WC_JOURNEY_UNAVAILABLE,
  message: 'Journey is not available right now. Try again in a moment...',
}

@Injectable()
export class JourneyService extends AbstractBaseService {
  constructor(private readonly worldCupFeatureApiService: WorldCupFeatureApiService, adminService: AdminService){
    super(adminService);
  }
  public async getJourney(lang?: string): Promise<JourneyScreenModel>{
    try { 
      const teamId =  this.getCurrentTeamId(); 
      const resolvelang = this.resolveLang(lang);      
      const apiResponse: JourneyApiResponse = await this.worldCupFeatureApiService.getTeamJourney(teamId, resolvelang );
      const matches: JourneyMatchViewModel[] = apiResponse.matches.map((match) => new JourneyMatchViewModel(match));

      return new JourneyScreenModel({
        worldCupId : apiResponse.worldCupId,
        teamId : apiResponse.teamId,
        teamName : apiResponse.teamName,
        lang : apiResponse.lang,
        worldCupStatus : apiResponse.worldCupStatus,
        stageReached : apiResponse.stageReached,
        stageReachedLabel : STAGE_LABELS[apiResponse.stageReached] || apiResponse.stageReached,
        isChampion : apiResponse.isChampion,
        isFinalPending : apiResponse.isFinalPending,
        eliminatedByTeamId : apiResponse.eliminatedByTeamId,
        eliminatedByTeamName : apiResponse.eliminatedByTeamName,
        summary : apiResponse.summary,
        matchesPlayed : apiResponse.matches.length,
        matches,
      });
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        JOURNEY_API_ERROR_STATUS_MAP,
        JOURNEY_API_ERROR_FALLBACK,
      );
    }
  }
}
