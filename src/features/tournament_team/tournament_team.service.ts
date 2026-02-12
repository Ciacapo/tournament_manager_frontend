import { myFetch } from "@/lib/backend";
import myEnv from "@/lib/env";
import type { TournamentTeam } from "./tournament_team.type";

export class TournamentTeamService {
    static async list(tournamentId: number): Promise<TournamentTeam[]> {
        const teams = await myFetch<TournamentTeam[]>(`${myEnv.backendApiUrl}/tournaments/${tournamentId}/teams`);
        return teams;
    }

    static async create({ data }: { data: Omit<TournamentTeam, 'id'> }): Promise<TournamentTeam> {
        const team = await myFetch<TournamentTeam>(`${myEnv.backendApiUrl}/tournaments/teams`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return team;
    }
}