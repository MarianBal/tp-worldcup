import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { GroupsApiResponse, GroupTableApiItem } from '../model/groups-api.interface';
import { GroupsViewModel } from '../model/groups-view-model.interface';

@Injectable({ providedIn: 'root' })
export class GroupsService extends BaseApiService {
  private readonly pageState: GroupsViewModel = {
    lang: 'es',
    loading: false,
    errorMessage: '',
    showNoSimulationState: false,
    selectedTeamLabel: '',
    selectedGroup: null,
    selectedGroupData: null,
    groups: [],
  };

  private hasInitialized = false;

  getViewModel(): GroupsViewModel {
    return this.pageState;
  }

  initialize(): void {
    if (this.hasInitialized) {
      this.loadGroups().subscribe();
      return;
    }

    this.hasInitialized = true;
    this.pageState.lang = 'es';
    this.loadGroups().subscribe();
  }

  selectGroup(group: string): void {
    this.pageState.selectedGroup = group;
    this.pageState.selectedGroupData = this.findSelectedGroup(group);
  }

  private loadGroups(): Observable<void> {
    const lang = 'es';
    this.pageState.lang = 'es';
    this.pageState.loading = true;
    this.pageState.errorMessage = '';

    return this.get<GroupsApiResponse>('/world-cup/groups', { lang }).pipe(
      map((response) => response.data),
      tap((data) => this.applyGroupsResponse(data)),
      map(() => undefined),
      catchError((error: HttpErrorResponse) => {
        if (this.isSimulationUnavailableError(error)) {
          this.resetGroups();
          this.pageState.showNoSimulationState = true;
          this.pageState.errorMessage = '';
          return of(undefined);
        }

        this.resetGroups();
        this.pageState.showNoSimulationState = false;
        this.pageState.errorMessage = 'No se pudieron cargar las tablas de grupos.';
        return of(undefined);
      }),
      finalize(() => (this.pageState.loading = false)),
    );
  }

  private applyGroupsResponse(data: GroupsApiResponse): void {
    this.pageState.showNoSimulationState = false;
    this.pageState.groups = data.groups ?? [];
    this.pageState.selectedTeamLabel = this.findSelectedTeamLabel(data.teamId);
    this.pageState.selectedGroup = data.selectedGroup ?? this.pageState.groups[0]?.group ?? null;
    this.pageState.selectedGroupData = this.findSelectedGroup(this.pageState.selectedGroup);
  }

  private findSelectedTeamLabel(teamId: string): string {
    const selectedTeam = this.pageState.groups
      .flatMap((group) => group.teams)
      .find((team) => team.teamId === teamId);

    return selectedTeam?.teamName ?? teamId.toUpperCase();
  }

  private findSelectedGroup(group: string | null): GroupTableApiItem | null {
    if (!group) {
      return null;
    }

    return this.pageState.groups.find((item) => item.group === group) ?? null;
  }

  private resetGroups(): void {
    this.pageState.selectedTeamLabel = '';
    this.pageState.selectedGroup = null;
    this.pageState.selectedGroupData = null;
    this.pageState.groups = [];
  }

  private isSimulationUnavailableError(error: HttpErrorResponse): boolean {
    const messageCode = (error?.error as { responseMessage?: { messageCode?: string } } | undefined)
      ?.responseMessage?.messageCode;

    return messageCode === 'WC_SIMULATION_UNAVAILABLE' || messageCode === 'WORLD_CUP_NOT_FOUND';
  }
}
