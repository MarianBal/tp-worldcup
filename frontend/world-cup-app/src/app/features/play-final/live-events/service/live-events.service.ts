import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { ResponseObject } from '../../../../core/models/response-object.interface';
import { LiveEventsApiResponse } from '../model/live-events-api.interface';

@Injectable({ providedIn: 'root' })
export class LiveEventsService extends BaseApiService {
  getLiveEvents(): Observable<ResponseObject<LiveEventsApiResponse>> {
    return this.get<LiveEventsApiResponse>('/final-match/live-events', {
      lang: this.getCurrentLang(),
    });
  }
}
