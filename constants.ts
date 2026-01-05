
import { Formation } from './types';

export const INITIAL_COINS = 10000;

export const FORMATION_CONFIGS: Record<Formation, string[]> = {
  '4-3-3': ['GK', 'DF', 'DF', 'DF', 'DF', 'MD', 'MD', 'MD', 'FW', 'FW', 'FW'],
  '4-4-2': ['GK', 'DF', 'DF', 'DF', 'DF', 'MD', 'MD', 'MD', 'MD', 'FW', 'FW'],
  '3-5-2': ['GK', 'DF', 'DF', 'DF', 'MD', 'MD', 'MD', 'MD', 'MD', 'FW', 'FW'],
  '5-4-1': ['GK', 'DF', 'DF', 'DF', 'DF', 'DF', 'MD', 'MD', 'MD', 'MD', 'FW'],
};

export const PACK_TYPES = [
  { id: 'bronze', name: 'Sobre Bronce', price: 500, rarityWeight: 'Bronze' as const, description: 'Jugadores base de La Liga.' },
  { id: 'silver', name: 'Sobre Plata', price: 2000, rarityWeight: 'Silver' as const, description: 'Jugadores competitivos.' },
  { id: 'gold', name: 'Sobre Oro', price: 7500, rarityWeight: 'Gold' as const, description: 'Las estrellas del campeonato.' },
  { id: 'legend', name: 'Sobre Élite', price: 25000, rarityWeight: 'Legend' as const, description: 'Probabilidad de cracks mundiales.' },
];
