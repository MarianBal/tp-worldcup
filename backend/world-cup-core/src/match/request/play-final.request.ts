import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

export class PlayFinalRequest {
  @ApiProperty({ example: 1, minimum: 1, maximum: 4, description: 'Select one option' })
  @IsInt()
  @Min(1)
  @Max(4)
  selectedOption: number;
}

