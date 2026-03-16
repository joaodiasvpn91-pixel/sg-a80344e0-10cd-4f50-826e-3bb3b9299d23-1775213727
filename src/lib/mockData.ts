export interface Player {
  id: string;
  name: string;
  avatar: string;
  position: string;
  rating: number;
  gamesPlayed: number;
  goals: number;
  attendance: number;
  behavior: number;
  zone: string;
  available: boolean;
}

export type GameFormat = "5v5" | "7v7" | "11v11";
export type VenueType = "sintético" | "pavilhão" | "campo";

export interface Game {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  format: GameFormat;
  venueType: VenueType;
  playersNeeded: number;
  playersConfirmed: number;
  maxPlayers: number;
  organizer: Player;
  status: "open" | "full" | "completed";
}

export interface Group {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  nextGame?: string;
  whatsappLink: string;
  avatar: string;
}

export const players: Player[] = [
  { id: "1", name: "Ricardo Silva", avatar: "RS", position: "Avançado", rating: 4.5, gamesPlayed: 32, goals: 18, attendance: 95, behavior: 5, zone: "Lisboa - Benfica", available: true },
  { id: "2", name: "Bruno Costa", avatar: "BC", position: "Médio", rating: 4.2, gamesPlayed: 28, goals: 7, attendance: 82, behavior: 4, zone: "Lisboa - Lumiar", available: true },
  { id: "3", name: "Miguel Santos", avatar: "MS", position: "Defesa", rating: 3.8, gamesPlayed: 45, goals: 2, attendance: 60, behavior: 3, zone: "Amadora", available: false },
  { id: "4", name: "João Ferreira", avatar: "JF", position: "Guarda-redes", rating: 4.7, gamesPlayed: 50, goals: 0, attendance: 98, behavior: 5, zone: "Lisboa - Alvalade", available: true },
  { id: "5", name: "André Lopes", avatar: "AL", position: "Avançado", rating: 4.0, gamesPlayed: 22, goals: 12, attendance: 70, behavior: 4, zone: "Oeiras", available: true },
  { id: "6", name: "Tiago Martins", avatar: "TM", position: "Médio", rating: 3.9, gamesPlayed: 18, goals: 5, attendance: 45, behavior: 2, zone: "Sintra", available: false },
  { id: "7", name: "Pedro Almeida", avatar: "PA", position: "Defesa", rating: 4.3, gamesPlayed: 40, goals: 3, attendance: 88, behavior: 5, zone: "Lisboa - Parque das Nações", available: true },
  { id: "8", name: "Rui Oliveira", avatar: "RO", position: "Lateral", rating: 4.1, gamesPlayed: 35, goals: 6, attendance: 75, behavior: 3, zone: "Cascais", available: true },
];

export const games: Game[] = [
  { id: "1", title: "Partida de Quarta", date: "2026-03-18", time: "20:00", location: "Campo Municipal", format: "11v11", venueType: "campo", playersNeeded: 4, playersConfirmed: 18, maxPlayers: 22, organizer: players[0], status: "open" },
  { id: "2", title: "Torneio Relâmpago", date: "2026-03-21", time: "16:00", location: "Sintético da Luz", format: "5v5", venueType: "sintético", playersNeeded: 0, playersConfirmed: 10, maxPlayers: 10, organizer: players[3], status: "full" },
  { id: "3", title: "Partida de Domingo", date: "2026-03-22", time: "10:00", location: "Campo do Parque", format: "7v7", venueType: "campo", playersNeeded: 4, playersConfirmed: 10, maxPlayers: 14, organizer: players[1], status: "open" },
  { id: "4", title: "Treino Aberto", date: "2026-03-25", time: "19:00", location: "Pavilhão Central", format: "5v5", venueType: "pavilhão", playersNeeded: 8, playersConfirmed: 2, maxPlayers: 10, organizer: players[4], status: "open" },
];

export const groups: Group[] = [
  { id: "1", name: "Partida FC", description: "Partidas todas as quartas e sextas", memberCount: 25, nextGame: "Quarta, 20:00", whatsappLink: "https://wa.me/group1", avatar: "⚽" },
  { id: "2", name: "Os Craques", description: "Futebol aos domingos de manhã", memberCount: 18, nextGame: "Domingo, 10:00", whatsappLink: "https://wa.me/group2", avatar: "🏆" },
  { id: "3", name: "Liga dos Amigos", description: "Torneios mensais entre equipas", memberCount: 40, nextGame: "Sábado, 16:00", whatsappLink: "https://wa.me/group3", avatar: "🎯" },
  { id: "4", name: "Veteranos United", description: "Para jogadores +35 anos", memberCount: 15, whatsappLink: "https://wa.me/group4", avatar: "👑" },
];

export const currentUser: Player = players[0];
