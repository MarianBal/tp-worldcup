// Decoradores para definir rutas y métodos HTTP
import { Controller, Get, Query } from '@nestjs/common';

// Decoradores para que el endpoint aparezca documentado en el Swagger
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

// Clase base del proyecto, la heredamos para usar createOkResponse()
// Le da el mismo formato a todas las respuestas de la app
import { AbstractController } from '../../basic/abstract.controller';

// El service que hace el trabajo, este controller solo lo llama
import { WorldCupHistoryService } from '../services/world-cup-history.service';

// Define qué parámetros acepta la URL, en este caso el ?lang=es opcional
import { CurrentWorldCupQueryRequest } from './request/current-world-cup-query.request';

// Agrupa el endpoint bajo "world-cup" en la documentación del Swagger
@ApiTags('world-cup')
// Todos los endpoints de esta clase van a empezar con /world-cup
@Controller('world-cup')
export class WorldCupHistoryController extends AbstractController {

  // NestJS inyecta automáticamente el service al crear el controller
  constructor(private readonly worldCupHistoryService: WorldCupHistoryService) {
    super();
  }

  // Responde al GET /worldCupCore/world-cup/history
  @Get('history')
  // Texto que aparece en el Swagger describiendo para qué sirve el endpoint
  @ApiOperation({ summary: 'World Cup - get world cup history list' })
  // Documenta que se puede pasar ?lang=es o ?lang=en como parámetro opcional
  @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
  public async getHistory(@Query() request: CurrentWorldCupQueryRequest): Promise<unknown> {
    // Le pasa el idioma al service y devuelve la respuesta
    // envuelta en el formato estándar de la app: { success, data, responseMessage }
    return this.createOkResponse(await this.worldCupHistoryService.getHistory(request.lang));
  }
}
