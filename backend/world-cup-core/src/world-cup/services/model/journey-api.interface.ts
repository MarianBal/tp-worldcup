export interface JouerneyMatchApiItem{
    
    stage: string,
    matchCode: string,
    opponentTeamId: string,
    opponentTeamName: string,
    goalsFor: number,
    goalsAgainst: number,
    result: string,
    resolution: string,
    isPending: boolean
}
export interface JourneyApiResponse{
    
    worldCupId: string,
    teamId: string,
    teamName: string,
    lang: string,
    worldCupStatus: string,
    stageReached: string,
    isChampion: boolean,
    isFinalPending: boolean,
    eliminatedByTeamId: string | null,
    eliminatedByTeamName: string | null,
    summary: string,
    matches: JouerneyMatchApiItem[]
}
