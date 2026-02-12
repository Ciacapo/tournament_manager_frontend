
export type Tournament = {
    id: number;
    name_tournament: string;
    date_tournament: string;
    place: string;
    tournament_winner_team_id?: number | null;
    tournament_state: string;
}