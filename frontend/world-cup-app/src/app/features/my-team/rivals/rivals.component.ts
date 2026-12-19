import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http'; // Para los errores
import { RivalsViewModel } from './model/rivals-view-model.interface';
import { RivalsService } from './service/rivals.service';

@Component({
  selector: 'app-rivals-page',
  standalone: false,
  templateUrl: './rivals.component.html',
  styleUrls: ['./rivals.component.css'],
})
export class RivalsPageComponent implements OnInit {
  viewModel: RivalsViewModel = {
    lang: 'es',
    loading: true,
    errorMessage: '',
    selectedTeamLabel: 'República Checa',
    totalRivals: 0,
    rivals: [] 
  };

  constructor(private rivalsService: RivalsService) {}

  ngOnInit(): void {
    // Pedimos los datos reales a NestJS
    this.rivalsService.getHistoricalRivals().subscribe({
      // Tipamos la respuesta usando la estructura que ya sabemos que manda el backend
      next: (respuesta: { totalRivals: number; rivals: RivalsViewModel['rivals'] }) => {
        this.viewModel.rivals = respuesta.rivals;
        this.viewModel.totalRivals = respuesta.totalRivals;
        this.viewModel.loading = false;
      },
      // Tipamos el error con la clase oficial de Angular o un Error común
      error: (err: HttpErrorResponse | Error) => {
        console.error('Error al traer los rivales:', err);
        this.viewModel.errorMessage = 'No se pudieron cargar los rivales.';
        this.viewModel.loading = false;
      }
    });
  }
}