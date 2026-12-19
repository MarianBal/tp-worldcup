export enum FinalChatErrorCode {
  FINAL_UNAVAILABLE = 'WC_FINAL_UNAVAILABLE',
  TURN_FETCH_FAILED = 'WC_FINAL_TURN_FETCH_FAILED',
};

export enum FinalChatErrorMessage {
  START_FINAL_FAILED = 'Error al iniciar la final.',
  FINAL_UNAVAILABLE = 'No hay una final disponible para jugar.',
  PLAY_TURN_FAILED = 'Error al jugar el turno.',
  TURN_FETCH_FAILED = 'No se pudo cargar data para jugar el turno.',
};

export enum FinalChatOptionAction {
  QUIT_MATCH = 'QUIT_MATCH',
  RESTART_MATCH = 'RESTART_MATCH',
};

export enum ZoneLabel {
  DEFENSE_THIRD = 'Tercio defensivo',
  MIDFIELD = 'Mediocampo',
  ATTACK_THIRD = 'Tercio de ataque',
  BOX = 'Área',
};

export enum EventTypeLabel {
  KICKOFF_EVENT = 'Saque inicial',
  HALF_TIME_EVENT = 'Medio tiempo',
  BALL_POSSESSION_EVENT = 'Posesión',
  ATTACK_EVENT = 'Ataque',
  DEFENSE_EVENT = 'Defensa',
  FREE_KICK_FOR_EVENT = 'Tiro libre a favor',
  FREE_KICK_AGAINST_EVENT = 'Tiro libre en contra',
  PENALTY_FOR_EVENT = 'Penal a favor',
  PENALTY_AGAINST_EVENT = 'Penal en contra',
  CORNER_FOR_EVENT = 'Córner a favor',
  CORNER_AGAINST_EVENT = 'Córner en contra',
  THROW_IN_FOR_EVENT = 'Lateral a favor',
  THROW_IN_AGAINST_EVENT = 'Lateral en contra',
  YELLOW_CARD_EVENT = 'Tarjeta amarilla',
  RED_CARD_EVENT = 'Tarjeta roja',
  LAST_PLAY_ONE_ON_ONE_FOR_EVENT = 'Mano a mano a favor',
  LAST_PLAY_ONE_ON_ONE_AGAINST_EVENT = 'Mano a mano en contra',
  LAST_PLAY_PENALTY_FOR_EVENT = 'Penal final a favor',
  LAST_PLAY_PENALTY_AGAINST_EVENT = 'Penal final en contra',
  FORFEIT_EVENT = 'Abandono',
  END = 'Fin del partido',
};