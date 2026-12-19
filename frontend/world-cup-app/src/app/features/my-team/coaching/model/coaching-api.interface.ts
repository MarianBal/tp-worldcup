export interface CoachingCoach {
  coachId: string;
  teamId: string;
  teamName: string;
  name: string;
  age: number;
  nationality: string;
  profile: string;
  profileLabel?: string;
  profileDescription?: string;
  riskAppetite: number;
  gameManagement: number;
  adaptability: number;
  pressingBias: number;
  possessionBias: number;
  defenseBias: number;
  maxStrategyChanges: number;
}

export interface CoachingTeamStrategy {
  teamId: string;
  strategy: string;
}

export interface CoachingTeamFormation {
  teamId: string;
  formation: string;
}

export interface CoachingTeamStats {
  attack: number;
  defense: number;
  midfield: number;
  overall: number;
  current_strategy: string;
  current_formation: string;
}

export interface CoachingStrategyCatalogItem {
  strategy: string;
  description: string;
  compatibleFormations: string[];
  strategyLineImpact?: CoachingStrategyLineImpact;
}

export interface CoachingStrategyLineImpact {
  attack: number;
  defense: number;
  midfield: number;
}

export interface CoachingFormationCatalogItem {
  formation: string;
  description: string;
  compatibleStrategies: string[];
}

export interface CoachingCompatibility {
  isCompatible: boolean;
  compatibleFormations: string[];
  compatibleStrategies: string[];
}

export interface CoachingTeamRatingItem {
  metric: string;
  value: number;
}

export interface CoachingTeamRatingDeltaItem {
  metric: string;
  strategyDelta: number;
  compatibilityPenalty: number;
  totalDelta: number;
}

export interface CoachingOverviewData {
  coach: {
    coach: CoachingCoach;
    profile: {
      code: string;
      label: string;
      description: string;
    };
  };

  tactics: {
    strategy: CoachingTeamStrategy;
    formation: CoachingTeamFormation;
  };

  catalogs: {
    strategies: CoachingStrategyCatalogItem[];
    formations: CoachingFormationCatalogItem[];
  };

  compatibility: CoachingCompatibility;
  stats: CoachingTeamStats;
  baseRatings: CoachingTeamRatingItem[];
  effectiveRatings: CoachingTeamRatingItem[];
  ratingDeltas: CoachingTeamRatingDeltaItem[];
  strategyPenalty: number;
}

