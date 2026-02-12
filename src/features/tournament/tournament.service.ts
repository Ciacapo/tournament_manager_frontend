import { myFetch } from "@/lib/backend";
import type { Tournament } from "./tournament.type";
import type { Game } from "../game/game.type";
import myEnv from "@/lib/env";

export class TournamentService {
    /**
     * Recupera tutti i tornei
     */
    static async list(): Promise<Tournament[]> {
        const tournaments = await myFetch<Tournament[]>(`${myEnv.backendApiUrl}/tournaments`);
        return tournaments;
    }

    /**
     * Recupera un singolo torneo per ID
     */
    static async getById(id: number): Promise<Tournament> {
        const tournament = await myFetch<Tournament>(`${myEnv.backendApiUrl}/tournaments/${id}`);
        return tournament;
    }

    /**
     * Crea un nuovo torneo
     */
    static async create({ data }: { data: Omit<Tournament, 'id'> }): Promise<Tournament> {
        const tournament = await myFetch<Tournament>(
            `${myEnv.backendApiUrl}/tournaments`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            }
        );
        return tournament;
    }

    /**
     * Alias: recupera un singolo torneo
     */
    static async get(id: number): Promise<Tournament> {
        return this.getById(id)
    }

    /**
     * Aggiorna un torneo esistente
     */
    static async update({ data, id }: { id: number, data: Partial<Tournament> }): Promise<Tournament> {
        const tournament = await myFetch<Tournament>(
            `${myEnv.backendApiUrl}/tournaments/${id}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            }
        );
        return tournament;
    }

    /**
     * Elimina un torneo
     */
    static async delete(id: number): Promise<void> {
        await myFetch<Tournament>(
            `${myEnv.backendApiUrl}/tournaments/${id}`,
            {
                method: 'DELETE'
            }
        );
    }

    /**
     * Avvia un torneo (cambia stato da 'setup' a 'in_progress')
     */
    static async start(id: number): Promise<Tournament> {
        const tournament = await myFetch<Tournament>(
            `${myEnv.backendApiUrl}/tournaments/${id}/start`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        return tournament;
    }

    /**
     * Genera il bracket del torneo (crea le 7 partite)
     */
    static async generateBracket(id: number): Promise<Tournament> {
        const tournament = await myFetch<Tournament>(
            `${myEnv.backendApiUrl}/tournaments/${id}/bracket`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        return tournament;
    }

    /**
     * Alias per generare il bracket
     */
    static async generate(id: number): Promise<Tournament> {
        return this.generateBracket(id)
    }

    /**
     * Recupera il bracket del torneo
     */
    static async bracket(id: number): Promise<any> {
        const bracket = await myFetch<any>(`${myEnv.backendApiUrl}/tournaments/${id}/bracket`)
        return bracket
    }

    /**
     * Recupera le squadre iscritte al torneo
     */
    static async getTeams(tournamentId: number) {
        const teams = await myFetch<any[]>(`${myEnv.backendApiUrl}/tournaments/${tournamentId}/teams`);
        return teams;
    }

    /**
     * Iscrive una squadra al torneo
     */
    static async enrollTeam(tournamentId: number, teamId: number) {
        const result = await myFetch<any>(
            `${myEnv.backendApiUrl}/tournaments/teams`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    tournament_id: tournamentId,
                    team_id: teamId,
                    team_state: 'in_game'
                })
            }
        );
        return result;
    }

    /**
     * Recupera tutte le partite del torneo
     */
    static async getGames(tournamentId: number): Promise<Game[]> {
        const allGames = await myFetch<Game[]>(`${myEnv.backendApiUrl}/games`);
        return allGames.filter(game => game.id_tournament === tournamentId);
    }
}