import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { FinalChatApiResponse } from '../model/final-chat-api.interface';
import { FinalChatViewModel } from '../model/final-chat-view-model.interface';
import { FinalChatErrorCode, FinalChatErrorMessage } from '../model/final-chat.enum';

@Injectable({ providedIn: 'root' })
export class FinalChatService extends BaseApiService {
  private viewModel: FinalChatViewModel = this.getInitialViewModel();

  getViewModel(): FinalChatViewModel {
    return this.viewModel;
  };

  initialize(): void {
    this.viewModel = this.getInitialViewModel();
  };

  async startFinal(): Promise<void> {
    this.viewModel.starting = true;
    this.viewModel.errorMessage = '';

    try {
      const response = await firstValueFrom(
        this.post<FinalChatApiResponse>('/final-match/start-final', {}),
      );

      if (!response.data) {
        this.viewModel.errorMessage = FinalChatErrorMessage.START_FINAL_FAILED;
        return;
      }

      this.viewModel.data = response.data;
      this.viewModel.showNoFinalState = false;

    } catch (error) {
      const httpError = error instanceof HttpErrorResponse ? error : null;
      this.viewModel.errorMessage =
        httpError?.error?.responseMessage?.messageCode === FinalChatErrorCode.FINAL_UNAVAILABLE
          ? FinalChatErrorMessage.FINAL_UNAVAILABLE
          : FinalChatErrorMessage.START_FINAL_FAILED;
    } finally {
      this.viewModel.starting = false;
    }
  }

  async play(optionIndex: number): Promise<void> {
    this.viewModel.sending = true;
    this.viewModel.actionErrorMessage = '';

    try {
      const response = await firstValueFrom(
        this.post<FinalChatApiResponse>('/final-match/play', { selectedOption: optionIndex }),
      );

      if (!response.data) {
        this.viewModel.actionErrorMessage = FinalChatErrorMessage.PLAY_TURN_FAILED;
        return;
      }

      this.viewModel.data = response.data;

    } catch (error) {
      const httpError = error instanceof HttpErrorResponse ? error : null;
      this.viewModel.errorMessage =
        httpError?.error?.responseMessage?.messageCode === FinalChatErrorCode.TURN_FETCH_FAILED
          ? FinalChatErrorMessage.TURN_FETCH_FAILED
          : FinalChatErrorMessage.PLAY_TURN_FAILED;
    } finally {
      this.viewModel.sending = false;
    }
  };

  private getInitialViewModel(): FinalChatViewModel {
    return {
      lang: this.getCurrentLang(),
      loading: false,
      starting: false,
      sending: false,
      errorMessage: '',
      actionErrorMessage: '',
      showNoFinalState: true,
      data: null,
      teamsPreview: null,
    };
  };
}