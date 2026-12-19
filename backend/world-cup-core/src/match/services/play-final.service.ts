import { HttpStatus, Injectable } from '@nestjs/common';
import { WorldCupApiService } from '../../basic/world-cup-api.service';
import { AdminService } from '../../admin/admin.service';
import { PlayFinalRequest } from '../request/play-final.request';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import {
  ApiErrorMappingRule,
  ApiErrorStatusMap,
  ErrorUtils,
} from '../../basic/error/error.utils';

// Interfaces
interface MatchResponseApiData {
  matchId: string;
  teamId: string;
  opponentId: string;
  teamName: string;
  opponentName: string;
  messageItems: unknown[];
  score: string;
  minute: number;
  turn: number;
  zone: string;
  possession: string;
  ballCarrier: string;
  teamStrategy: string;
  opponentStrategy: string;
  teamFormation: string;
  opponentFormation: string;
  teamCoach: string;
  opponentCoach: string;
  teamCaptain: string;
  opponentCaptain: string;
  lastEvent: string;
  result: string;
  options: unknown[];
};

interface WorldCupResponse<T> {
  data: T;
};

// Errors play-final
const PLAY_FINAL_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_UNAVAILABLE,
    message: 'Play final data was not found.',
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_UNAVAILABLE,
    message: 'Final is already in progress or unavailable.',
  }
};

const PLAY_FINAL_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_FINAL_UNAVAILABLE,
  message: 'Unable to load data for playing final from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

// Errors play-turn
const PLAY_TURN_FINAL_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_TURN_FETCH_FAILED,
    message: 'Play turn data was not found.',
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_FINAL_TURN_FETCH_FAILED,
    message: 'The final match has already ended or is in an invalid state.',
  }
};

const PLAY_TURN_FINAL_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_FINAL_TURN_FETCH_FAILED,
  message: 'Unable to load play turn data from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

//play-final
@Injectable()
export class PlayFinalService extends AbstractBaseService {
  constructor(
    adminService: AdminService,
    worldCupApiService: WorldCupApiService,
  ) {
    super(adminService, worldCupApiService);
  };

  public async startFinal(): Promise<MatchResponseApiData> {
    try {

      const payload = {
        teamId: this.getCurrentTeamId(),
        lang: this.getCurrentLang()
      };

      const response = await this.worldCupApiService.post<
        WorldCupResponse<MatchResponseApiData>
      >('/match/start-final', payload);

      return response.data;
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        PLAY_FINAL_ERROR_STATUS_MAP,
        PLAY_FINAL_API_ERROR_FALLBACK,
      );
    };
  };

  //play-turn
  public async playTurn(
    body: PlayFinalRequest,
  ): Promise<MatchResponseApiData> {
    try {
      const payload = {
        selectedOption: body.selectedOption,
        lang: this.getCurrentLang()
      };

      const response = await this.worldCupApiService.post<
        WorldCupResponse<MatchResponseApiData>
      >('/match/play', payload);

      return response.data;
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        PLAY_TURN_FINAL_ERROR_STATUS_MAP,
        PLAY_TURN_FINAL_API_ERROR_FALLBACK,
      );
    }
  }
}
