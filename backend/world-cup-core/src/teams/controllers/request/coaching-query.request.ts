import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { StrategyEnum } from '../../services/model/coaching-service.enum';

//DTOs de los POST

export class UpdateStrategyRequest {
  @ApiProperty({ enum: StrategyEnum })
  @IsEnum(StrategyEnum)
  strategy!: StrategyEnum;
}

export class UpdateFormationRequest {
  @ApiProperty({ example: '4-4-2' })
  @IsString()
  formation!: string;
}

/** Reset tactics, no body needed because teamId comes from session */
export class ResetTeamTacticsRequest {}