const RESULT_LABELS : Record<string, string> = {
    WIN: 'VICTORIA',
    LOSS: 'DERROTA',
    DRAW: 'EMPATE'
}; 

export const STAGE_LABELS: Record<string, string> = {
  GROUP_STAGE: 'Fase de grupos',
  ROUND_OF_32: 'Dieciseisavos',
  ROUND_OF_16: 'Octavos',
  QUARTER_FINALS: 'Cuartos',
  SEMI_FINALS: 'Semifinal',
  THIRD_PLACE: 'Tercer puesto',
  FINAL: 'Final',
};

const RESOLUTION_LABELS: Record<string, string> = {
  REGULAR_TIME: 'Tiempo regular',
  EXTRA_TIME: 'Prórroga',
  PENALTIES: 'Penales',
};



export class JourneyMatchViewModel{
    public stage: string;
    public matchCode: string;
    public opponentTeamId: string;
    public opponentTeamName: string;
    public goalsFor: number;
    public goalsAgainst: number;
    public result: string;
    public resolution: string;
    public isPending: boolean;
    public stageLabel: string;
    public opponentFlag: string;
    public scoreLabel: string;
    public score: string;
    public resultLabel: string;
    public resultStyle: string;
    public resolutionLabel: string;

    constructor(match:{
    stage: string,
    matchCode: string,
    opponentTeamId: string,
    opponentTeamName: string,
    goalsFor: number,
    goalsAgainst: number,
    result: string,
    resolution: string,
    isPending: boolean

    }){
        this.stage = match.stage;
        this.matchCode = match.matchCode;
        this.opponentTeamId = match.opponentTeamId;
        this.opponentTeamName = match.opponentTeamName;
        this.goalsFor = match.goalsFor;
        this.goalsAgainst = match.goalsAgainst;
        this.isPending = match.isPending;
        this.stageLabel = STAGE_LABELS[match.stage] || match.stage;
        this.opponentFlag = ''; // No se usa, el frontend lo maneja...
        this.score = match.isPending ? 'Pendiente' :  `${match.goalsFor} - ${match.goalsAgainst}`;
        this.scoreLabel = this.score;
        this.result = RESULT_LABELS[match.result] || this.result;
        this.resultLabel = match.isPending ? 'PENDIENTE' : this.result;
        this.resultStyle = match.isPending ? 'PENDIENTE' : match.result;
        this.resolution = match.resolution;
        this.resolutionLabel = match.isPending ? 'Pendiente' : 
            RESOLUTION_LABELS[match.resolution] || match.resolution;
    }  
}
export class JourneyScreenModel{
    public worldCupId: string;
    public teamId: string;
    public teamName: string;
    public lang: string;
    public worldCupStatus: string;
    public stageReached: string;
    public isChampion: boolean;
    public isFinalPending: boolean;
    public eliminatedByTeamId: string | null;
    public eliminatedByTeamName: string | null;
    public summary: string;
    public stageReachedLabel: string;
    public matchesPlayed: number;
    public matches: JourneyMatchViewModel[];

    constructor(data:{
    worldCupId: string;
    teamId: string;
    teamName: string;
    lang: string;
    worldCupStatus: string;
    stageReached: string;
    stageReachedLabel: string;
    isChampion: boolean;
    isFinalPending: boolean;
    eliminatedByTeamId: string | null;
    eliminatedByTeamName: string | null;
    summary: string;
    matchesPlayed: number;
    matches: JourneyMatchViewModel[];
    }){
        this.worldCupId = data.worldCupId;
        this.teamId = data.teamId;
        this.teamName = data.teamName;
        this.lang = data.lang;
        this.worldCupStatus = data.worldCupStatus;
        this.stageReached = data.stageReached;
        this.isChampion = data.isChampion;
        this.isFinalPending = data.isFinalPending;
        this.eliminatedByTeamId = data.eliminatedByTeamId;
        this.eliminatedByTeamName = data.eliminatedByTeamName
        this.summary = data.summary;
        this.stageReachedLabel = data.stageReachedLabel;
        this.matchesPlayed = data.matches.length;
        this.matches = data.matches;


    }
}