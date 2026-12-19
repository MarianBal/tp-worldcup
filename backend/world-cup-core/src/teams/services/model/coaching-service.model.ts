import {
  CoachApiItem,
  CoachProfileApiItem,
  TeamStrategyApiResponse,
  TeamFormationApiResponse,
  MatchStrategyApiItem,
  MatchFormationApiItem,
} from './coaching-service.interface';
import { TeamStatsApiResponse } from '../../../world-cup/services/model/simulation-service.interface';

/** Item rating */
export interface CoachingTeamRatingItemModel {
  metric: string;
  value: number;
}

/** Item delta rating */
export interface CoachingTeamRatingDeltaItemModel {
  metric: string;
  strategyDelta: number;
  compatibilityPenalty: number;
  totalDelta: number;
}

/** coach information */
export class CoachingCoachModel {
  public coach: CoachApiItem;
  public profile: CoachProfileApiItem;

  constructor(data: { coach: CoachApiItem; profile: CoachProfileApiItem }) {
    this.coach = data.coach;
    this.profile = data.profile;
  }
}

/** actual tactics information */
export class CoachingTacticsModel {
  public strategy: TeamStrategyApiResponse;
  public formation: TeamFormationApiResponse;

  constructor(data: {
    strategy: TeamStrategyApiResponse;
    formation: TeamFormationApiResponse;
  }) {
    this.strategy = data.strategy;
    this.formation = data.formation;
  }
}

/** strategies and formations catalogs */
export class CoachingCatalogsModel {
  public strategies: MatchStrategyApiItem[];
  public formations: MatchFormationApiItem[];

  constructor(data: {
    strategies: MatchStrategyApiItem[];
    formations: MatchFormationApiItem[];
  }) {
    this.strategies = data.strategies;
    this.formations = data.formations;
  }
}

/** strategy and formation compatibility */
export class CoachingCompatibilityModel {
  public isCompatible: boolean;
  public compatibleFormations: string[];
  public compatibleStrategies: string[];

  constructor(data: {
    isCompatible: boolean;
    compatibleFormations: string[];
    compatibleStrategies: string[];
  }) {
    this.isCompatible = data.isCompatible;
    this.compatibleFormations = data.compatibleFormations;
    this.compatibleStrategies = data.compatibleStrategies;
  }
}

/** endpoint response final model */
export class CoachingModel {
  public coach: CoachingCoachModel;
  public tactics: CoachingTacticsModel;
  public catalogs: CoachingCatalogsModel;
  public compatibility: CoachingCompatibilityModel;
  public stats: TeamStatsApiResponse;

  public baseRatings: CoachingTeamRatingItemModel[];
  public effectiveRatings: CoachingTeamRatingItemModel[];
  public ratingDeltas: CoachingTeamRatingDeltaItemModel[];
  public strategyPenalty: number;

  constructor(data: {
    coach: CoachingCoachModel;
    tactics: CoachingTacticsModel;
    catalogs: CoachingCatalogsModel;
    compatibility: CoachingCompatibilityModel;
    stats: TeamStatsApiResponse;
    baseRatings: CoachingTeamRatingItemModel[];
    effectiveRatings: CoachingTeamRatingItemModel[];
    ratingDeltas: CoachingTeamRatingDeltaItemModel[];
    strategyPenalty: number;
  }) {
    this.coach = data.coach;
    this.tactics = data.tactics;
    this.catalogs = data.catalogs;
    this.compatibility = data.compatibility;
    this.stats = data.stats;

    this.baseRatings = data.baseRatings;
    this.effectiveRatings = data.effectiveRatings;
    this.ratingDeltas = data.ratingDeltas;
    this.strategyPenalty = data.strategyPenalty;
  }
}