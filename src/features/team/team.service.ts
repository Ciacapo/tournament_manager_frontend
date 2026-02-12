import { myFetch } from "@/lib/backend";
import type { Team } from "./team.type";
import myEnv from "@/lib/env";




export class TeamService {
    static async list(): Promise<Team[]> {
        const teams = await myFetch<Team[]>(`${myEnv.backendApiUrl}/teams`);
        return teams;
    }
    
    static async create({ data }: { data: Omit<Team, 'id'> }): Promise<Team> {
        const team = await myFetch<Team>(`${myEnv.backendApiUrl}/teams`,
            {
                method: 'POST',
                body: JSON.stringify(data)
            }
        );
        return team;
    }
    static async update({ data, id }: { id: number, data: Omit<Team, 'id'> }): Promise<Team> {
        const team = await myFetch<Team>(`${myEnv.backendApiUrl}/teams/${id}`,
            {
                method: 'PUT',
                body: JSON.stringify(data)
            }
        );
        return team;
    }
    static async delete(id: number): Promise<void> {
        await myFetch<Team>(`${myEnv.backendApiUrl}/teams/${id}`, {
            method: 'DELETE'
        });
    }
}