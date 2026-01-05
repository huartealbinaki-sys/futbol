
export type Rarity = 'Bronze' | 'Silver' | 'Gold' | 'Legend';
export type Formation = '4-3-3' | '4-4-2' | '3-5-2' | '5-4-1';

export interface Player {
  id: string;
  name: string;
  team: string;
  nation: string; // Nacionalidad del jugador
  clubLogoUrl?: string; // Logo real del club
  position: 'GK' | 'DF' | 'MD' | 'FW';
  rating: number;
  rarity: Rarity;
  price?: number;
  imageUrl: string; // URL de la foto real del jugador
  stats: {
    pac: number;
    sho: number;
    pas: number;
    dri: number;
    def: number;
    phy: number;
  };
}

export interface Pack {
  id: string;
  name: string;
  price: number;
  rarityWeight: Rarity;
  description: string;
}

export interface MatchResult {
  matchDay: number;
  score: number;
  summary: string;
  topPerformers: {
    playerId: string;
    points: number;
    reason: string;
  }[];
}

export interface LeagueParticipant {
  id: string;
  managerName: string;
  teamName: string;
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  isUser: boolean;
  overallRating: number;
  squad: Player[];
}

export interface UserState {
  id: string;
  username: string;
  teamName: string;
  leagueName: string;
  leagueCode: string;
  coins: number;
  points: number;
  collection: Player[];
  squad: (Player | null)[];
  bench: Player[];
  formation: Formation;
  history: MatchResult[];
  leagueParticipants: LeagueParticipant[];
  isInitialized: boolean;
}
