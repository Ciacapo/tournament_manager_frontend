export type Game = {
    id: number;
    round: string;
    game_state: 'scheduled' | 'played';
    next_game_id: number | null;
    next_slot: 'A' | 'B' | null;
    team_a_id: number | null;
    team_b_id: number | null;
    game_winner_team_id: number | null;
    id_tournament: number;
}