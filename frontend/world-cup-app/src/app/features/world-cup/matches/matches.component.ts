import { Component, OnInit } from '@angular/core';
import {
  MatchItem,
  MatchesData,
  MatchesService,
  ResponseObject,
} from './service/matches.service';

@Component({
  selector: 'app-matches-page',
  standalone: false,
  templateUrl: './matches.component.html',
  styleUrls: ['./matches.component.css'],
})
export class MatchesPageComponent implements OnInit {
  public loading = false;
  public errorMessage = '';

  public totalMatches = 0;
  public playedMatches = 0;
  public pendingMatches = 0;

  public matches: MatchItem[] = [];
  public selectedMatchCode: string | null = null; // Almacena el código del partido actualmente seleccionado para mostrar sus detalles. Si es null, no se muestra ningún detalle de partido.

  constructor(private readonly matchesService: MatchesService) {}

  public ngOnInit(): void {
    this.loadMatches();
  }

  public toggleMatchDetails(matchCode: string): void { // Si el mismo partido ya está abierto, se cierra. De lo contrario, se abre el nuevo partido.
    this.selectedMatchCode =
      this.selectedMatchCode === matchCode ? null : matchCode;
  }

  public isMatchSelected(matchCode: string): boolean { // Devuelve true si el partido con el código dado es el partido actualmente seleccionado, lo que se utiliza para mostrar u ocultar los detalles del partido en la interfaz de usuario.
    return this.selectedMatchCode === matchCode;
  }

  private loadMatches(): void {
    this.loading = true;
    this.errorMessage = '';

    this.matchesService.getMatches().subscribe({
      next: (response: ResponseObject<MatchesData>) => {
        this.totalMatches = response.data.totalMatches;
        this.playedMatches = response.data.playedMatches;
        this.pendingMatches = response.data.pendingMatches;
        this.matches = response.data.matches;

        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudieron cargar los partidos.';
        this.loading = false;
      },
    });
  }
}