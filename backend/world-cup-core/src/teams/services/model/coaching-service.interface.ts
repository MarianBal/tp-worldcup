export interface CoachApiItem {
  name: string;
  nationality: string;
  age: number;
  profile: string; // código del perfil (ej: DEFENSIVE, ATTACKING)
}

export interface CoachProfileApiItem {
  code: string;
  label: string;
  description: string;
}

export interface TeamStrategyApiResponse {
  strategy: string;
}

export interface TeamFormationApiResponse {
  formation: string;
}

export interface MatchStrategyApiItem {
  strategy: string;
  description: string;
  compatibleFormations: string[];
  strategyLineImpact: {
    attack: number;
    defense: number;
    midfield: number;
  };
}


export interface MatchFormationApiItem {
  formation: string;
  description: string;
  compatibleStrategies: string[];
}

export interface ResetTeamTacticsApiResponse {
  strategy: string;
  formation: string;
}


