import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// Importamos la interfaz para que sepa qué forma tiene la respuesta
import { RivalsApiResponse } from '../model/rivals-api.interface';

@Injectable({
  providedIn: 'root'
})
export class RivalsService {
  // Esta es la ruta hacia el backend
  private apiUrl = 'http://localhost:4101/worldCupCore/my-team/rivals';

  constructor(private http: HttpClient) { }

  // Acá está la función de Angular
  getHistoricalRivals(): Observable<RivalsApiResponse> {
    return this.http.get<RivalsApiResponse>(this.apiUrl);
  }
}