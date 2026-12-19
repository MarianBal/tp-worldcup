import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import {
  CoachingModel,
  CoachingCoachModel,
  CoachingTacticsModel,
  CoachingCatalogsModel,
  CoachingCompatibilityModel,
  CoachingTeamRatingItemModel,
  CoachingTeamRatingDeltaItemModel,
} from './model/coaching-service.model';
import {
  TeamStrategyApiResponse,
  TeamFormationApiResponse,
  ResetTeamTacticsApiResponse,
} from './model/coaching-service.interface';
import { TeamStatsApiResponse } from '../../world-cup/services/model/simulation-service.interface';

@Injectable()
/** extends AbstractBaseService to have access to common methods. 
 * WorldCupFeatureApiService is injected to call API. */
export class CoachingService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  /** Returns full coaching + tactics data for the selected team */
  public async getCoaching(): Promise<CoachingModel> {
    try {
      /** Retrieve (recuperar) the current team ID and language */
      const teamId = this.getCurrentTeamId();
      const lang = this.getCurrentLang();
      /** Calls API via WorldCupFeatureApiService to retrieve coaching data */
      const coachesResponse = await this.worldCupFeatureApiService.getTeamCoaches(teamId);
      const profilesResponse = await this.worldCupFeatureApiService.getCoachProfiles(lang);
      const statsResponse: TeamStatsApiResponse =
        await this.worldCupFeatureApiService.getTeamStats(teamId, lang);
      const strategyResponse =
        await this.worldCupFeatureApiService.getTeamStrategy(teamId, lang);
      const formationResponse =
        await this.worldCupFeatureApiService.getTeamFormation(teamId, lang);
      const strategiesCatalog =
        await this.worldCupFeatureApiService.getMatchStrategies(lang);
      const formationsCatalog =
        await this.worldCupFeatureApiService.getMatchFormations(lang);

      // --- RATINGS ---

      // 1) Build base ratings
      const baseRatings: CoachingTeamRatingItemModel[] = [
        { metric: 'ATTACK', value: statsResponse.attack },
        { metric: 'MIDFIELD', value: statsResponse.midfield },
        { metric: 'DEFENSE', value: statsResponse.defense },
        { metric: 'OVERALL', value: statsResponse.overall },
      ];

      /** Get strategy impact configuration from catalogs 
      * In order not to break frontend if API returns empty or undefined = 000, no impact no modifications */
      const strategyConfig = strategiesCatalog.find(
        (s) => s.strategy === strategyResponse.strategy,
      );

      const impact = strategyConfig?.strategyLineImpact ?? {
        attack: 0,
        defense: 0,
        midfield: 0,
      };

      // 3) compatibility and penalty
      const isCompatible =
        strategiesCatalog
          .find((s) => s.strategy === strategyResponse.strategy)
          ?.compatibleFormations.includes(formationResponse.formation) ?? false;

      const penalty = isCompatible ? 0 : -5;

      // 4) Calculate effective ratings (base + strategy impact + penalty)
      const effectiveRatings: CoachingTeamRatingItemModel[] = [
        {
          metric: 'ATTACK',
          value: statsResponse.attack + impact.attack + penalty,
        },
        {
          metric: 'MIDFIELD',
          value: statsResponse.midfield + impact.midfield + penalty,
        },
        {
          metric: 'DEFENSE',
          value: statsResponse.defense + impact.defense + penalty,
        },
        {
          metric: 'OVERALL',
          value:
            statsResponse.overall +
            Math.round(
              (impact.attack + impact.midfield + impact.defense) / 3,
            ) +
            penalty,
        },
      ];

      // 5) Calculate rating deltas (effective - base) and overall strategy delta
      const overallStrategyDelta = Math.round(
        (impact.attack + impact.midfield + impact.defense) / 3,
      );

      const ratingDeltas: CoachingTeamRatingDeltaItemModel[] = [
        {
          metric: 'ATTACK',
          strategyDelta: impact.attack,
          compatibilityPenalty: penalty,
          totalDelta: impact.attack + penalty,
        },
        {
          metric: 'MIDFIELD',
          strategyDelta: impact.midfield,
          compatibilityPenalty: penalty,
          totalDelta: impact.midfield + penalty,
        },
        {
          metric: 'DEFENSE',
          strategyDelta: impact.defense,
          compatibilityPenalty: penalty,
          totalDelta: impact.defense + penalty,
        },
        {
          metric: 'OVERALL',
          strategyDelta: overallStrategyDelta,
          compatibilityPenalty: penalty,
          totalDelta: overallStrategyDelta + penalty,
        },
      ];

      //  COMPATIBILITY
      const selectedStrategyConfig = strategiesCatalog.find(
        (s) => s.strategy === strategyResponse.strategy,
      );

      const selectedFormationConfig = formationsCatalog.find(
        (f) => f.formation === formationResponse.formation,
      );
      /** Return models for frontend */
      const compatibility = new CoachingCompatibilityModel({
        isCompatible,
        compatibleFormations: selectedStrategyConfig?.compatibleFormations ?? [],
        compatibleStrategies: selectedFormationConfig?.compatibleStrategies ?? [],
      });

      return new CoachingModel({
        coach: new CoachingCoachModel({
          coach: coachesResponse[0],
          profile:
            profilesResponse.coachProfiles.find(
              (p) => p.code === coachesResponse[0].profile,
            ) ?? profilesResponse.coachProfiles[0],
        }),

        tactics: new CoachingTacticsModel({
          strategy: strategyResponse,
          formation: formationResponse,
        }),

        catalogs: new CoachingCatalogsModel({
          strategies: strategiesCatalog,
          formations: formationsCatalog,
        }),

        compatibility,
        stats: statsResponse,

        baseRatings,
        effectiveRatings,
        ratingDeltas,
        strategyPenalty: penalty,
      });
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        COACHING_API_ERROR_STATUS_MAP,
        COACHING_API_ERROR_FALLBACK,
      );
    }
  }
  /// Saves team strategy selected by the user
  public async updateStrategy(strategy: string): Promise<TeamStrategyApiResponse> {
    try {
      const teamId = this.getCurrentTeamId();
      return await this.worldCupFeatureApiService.updateTeamStrategy(teamId, strategy);
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        COACHING_API_ERROR_STATUS_MAP,
        COACHING_API_ERROR_FALLBACK,
      );
    }
  }
  /// Saves team formation selected by the user
  public async updateFormation(formation: string): Promise<TeamFormationApiResponse> {
    try {
      const teamId = this.getCurrentTeamId();
      return await this.worldCupFeatureApiService.updateTeamFormation(teamId, formation);
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        COACHING_API_ERROR_STATUS_MAP,
        COACHING_API_ERROR_FALLBACK,
      );
    }
  }


  public async resetTeamTactics(): Promise<ResetTeamTacticsApiResponse> {
    const teamId = this.getCurrentTeamId();
    return this.worldCupFeatureApiService.resetTeamTactics(teamId);
  }


}

const COACHING_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_COACHING_UNAVAILABLE,
    message: 'Coaching data for the selected team was not found.',
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_COACHING_UNAVAILABLE,
    message: 'Coaching data is not available right now. Try again in a moment.',
  },
};

const COACHING_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_COACHING_UNAVAILABLE,
  message: 'Unable to load coaching data from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};