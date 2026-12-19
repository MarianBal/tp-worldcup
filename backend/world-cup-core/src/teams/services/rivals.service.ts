import { Injectable, HttpException, HttpStatus } from '@nestjs/common';


declare const process: { env: Record<string, string | undefined> };

@Injectable()
export class RivalsService {
  
  async getHistoricalRivals() {
    const teamId = process.env.TEAM_ID || 'cze';
    
    
    const apiHost = process.env.WORLD_CUP_API_URL || 'http://localhost:5101';
    const apiPath = process.env.WORLD_CUP_API_BASE_PATH || '/worldCup';
    
    const urlCompleta = `${apiHost}${apiPath}/teams/${teamId}/rivals`;
    
    try {
      const response = await fetch(urlCompleta);
      
      if (!response.ok) {
        throw new Error(`La API respondió con error: ${response.status}`);
      }

      const rivalesCrudos = await response.json();

      
      const rivalesMapeados = rivalesCrudos.data.map((rival: { id: string; name: string }) => {
        return {
          id: rival.id,
          name: rival.name,
          shortCode: rival.id.toUpperCase(), 
          flag: rival.id, 
          confederation: 'TBD', 
          overallRating: 0,
          coachName: 'TBD',
          captainName: 'TBD',
          strategy: 'TBD',
          strategyLabel: 'TBD',
          formation: 'TBD'
        };
      });

      return {
        teamId: teamId,
        totalRivals: rivalesMapeados.length,
        rivals: rivalesMapeados
      };

    } catch (error) {
      throw new HttpException(
        'Error de comunicación con la WorldCupAPI', 
        HttpStatus.BAD_GATEWAY
      );
    }
  }
}