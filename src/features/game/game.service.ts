import { myFetch } from "@/lib/backend";
import type { Game } from "./game.type";
import myEnv from "@/lib/env";

export class GameService {
    /**
     * Recupera tutte le partite
     */
    static async list(): Promise<Game[]> {
        const games = await myFetch<Game[]>(`${myEnv.backendApiUrl}/games`);
        return games;
    }

    /**
     * Recupera una partita per ID
     */
    static async getById(id: number): Promise<Game> {
        const game = await myFetch<Game>(`${myEnv.backendApiUrl}/games/${id}`);
        return game;
    }

    /**
     * Gioca una partita specificando il vincitore
     * Questo endpoint gestisce automaticamente:
     * - Aggiornamento dello stato della partita a 'played'
     * - Eliminazione della squadra perdente
     * - Avanzamento del vincitore alla partita successiva
     * - Chiusura del torneo se è la finale
     */
    static async play(gameId: number, winnerTeamId: number): Promise<Game> {
        const game = await myFetch<Game>(
            `${myEnv.backendApiUrl}/games/${gameId}/play`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    winner_team_id: winnerTeamId
                })
            }
        );
        return game;
    }

    /**
     * Crea una nuova partita
     */
    static async create({ data }: { data: Omit<Game, 'id'> }): Promise<Game> {
        const game = await myFetch<Game>(
            `${myEnv.backendApiUrl}/games`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            }
        );
        return game;
    }

    /**
     * Aggiorna una partita
     */
    static async update({ data, id }: { id: number, data: Partial<Game> }): Promise<Game> {
        const game = await myFetch<Game>(
            `${myEnv.backendApiUrl}/games/${id}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            }
        );
        return game;
    }

    /**
     * Elimina una partita
     */
    static async delete(id: number): Promise<void> {
        await myFetch<void>(
            `${myEnv.backendApiUrl}/games/${id}`, 
            {
                method: 'DELETE'
            }
        );
    }
}