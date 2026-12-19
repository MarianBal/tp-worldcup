import { HttpStatus, Injectable } from "@nestjs/common";
import { AdminService } from "../../admin/admin.service";
import { AbstractBaseService } from "../../basic/abstract-base.service";
import {
  ApiErrorMappingRule,
  ApiErrorStatusMap,
  ErrorUtils,
} from "../../basic/error/error.utils";
import {
  normalizeNonNegativeNumber,
  normalizeSignedNumber,
} from "../../basic/helpers/normalize.helper";
import { WorldCupCoreErrorCode } from "../../basic/model/world-cup-core-error-code.enum";
import { WorldCupFeatureApiService } from "../../basic/world-cup-feature-api.service";
import {
  CurrentWorldCupApiResponse,
  WorldCupGroupApiResponse,
  WorldCupGroupTeamApiItem,
} from "./model/simulation-service.interface";

enum QualificationBadge {
  QUALIFIED = "QUALIFIED",
  BEST_THIRD = "BEST_THIRD",
  NONE = "NONE",
}

interface GroupTeamRowApiItem {
  teamId: string;
  teamName: string;
  confederation: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  position: number;
  isQualified: boolean;
  isBestThird: boolean;
  isSelectedTeam: boolean;
  qualificationBadge: QualificationBadge;
}

interface GroupTableApiItem {
  group: string;
  matchesPlayed: number;
  hasBestThird: boolean;
  teams: GroupTeamRowApiItem[];
}

interface GroupsScreenResponse {
  teamId: string;
  selectedTeamLabel: string;
  worldCupId: string | null;
  worldCupStatus: string | null;
  groups: GroupTableApiItem[];
}

const SIMULATION_UNAVAILABLE_MESSAGE =
  "World Cup simulation is not available yet. Run simulation first.";

const GROUPS_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
    message: SIMULATION_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
    message: SIMULATION_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
};

const GROUPS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_GROUPS_FETCH_FAILED,
  message: "Unable to load group stage data from World Cup API.",
  statusCode: HttpStatus.BAD_GATEWAY,
};

@Injectable()
export class GroupsService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getCurrentGroups(lang?: string): Promise<GroupsScreenResponse> {
    const resolvedLang = this.resolveLang(lang);

    try {
      const worldCup =
        await this.worldCupFeatureApiService.getCurrentWorldCup(resolvedLang);
      const groups =
        await this.worldCupFeatureApiService.getCurrentGroups(resolvedLang);
      return this.buildGroupsScreen(worldCup, groups);
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(
        error,
        GROUPS_API_ERROR_STATUS_MAP,
        GROUPS_API_ERROR_FALLBACK,
      );
    }
  }

  private buildGroupsScreen(
    worldCup: CurrentWorldCupApiResponse,
    groups: WorldCupGroupApiResponse[],
  ): GroupsScreenResponse {
    const selectedTeamId = this.getCurrentTeamId().toLowerCase();
    const groupTables = (groups ?? []).map((group) =>
      this.buildGroupTable(group, selectedTeamId),
    );
    
    const selectedTeamRow = groupTables
      .find((group) =>
        group.teams.some((team) => team.teamId === selectedTeamId),
      )
      ?.teams.find((team) => team.teamId === selectedTeamId);

    return {
      teamId: selectedTeamId,
      selectedTeamLabel: selectedTeamRow?.teamName ?? '',
      worldCupId: worldCup.worldCupId ?? null,
      worldCupStatus: worldCup.status ?? null,
      groups: groupTables,
    };
  }

  private buildGroupTable(
    group: WorldCupGroupApiResponse,
    selectedTeamId: string,
  ): GroupTableApiItem {
    const teams = (group.teams ?? []).map((team) =>
      this.buildTeamRow(team, selectedTeamId),
    );

    return {
      group: group.group ?? "",
      matchesPlayed: teams.reduce((sum, team) => sum + team.played, 0) / 2,
      hasBestThird: teams.some((team) => team.isBestThird),
      teams,
    };
  }

  private buildTeamRow(
    team: WorldCupGroupTeamApiItem,
    selectedTeamId: string,
  ): GroupTeamRowApiItem {
    const teamId = (team.teamId ?? "").toLowerCase();
    const isQualified = team.isQualified;
    const isBestThird = team.isBestThird;

    return {
      teamId,
      teamName: team.teamName ?? teamId.toUpperCase(),
      confederation: team.confederation ?? "-",
      played: normalizeNonNegativeNumber(team.played),
      wins: normalizeNonNegativeNumber(team.wins),
      draws: normalizeNonNegativeNumber(team.draws),
      losses: normalizeNonNegativeNumber(team.losses),
      goalsFor: normalizeNonNegativeNumber(team.goalsFor),
      goalsAgainst: normalizeNonNegativeNumber(team.goalsAgainst),
      goalDifference: normalizeSignedNumber(team.goalDifference),
      points: normalizeNonNegativeNumber(team.points),
      position: normalizeNonNegativeNumber(team.position),
      isQualified,
      isBestThird,
      isSelectedTeam: teamId === selectedTeamId,
      qualificationBadge: isBestThird
        ? QualificationBadge.BEST_THIRD
        : isQualified
          ? QualificationBadge.QUALIFIED
          : QualificationBadge.NONE,
    };
  }
}
