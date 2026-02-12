import { useParams, useLocation, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { TournamentService } from "@/features/tournament/tournament.service";
import { TournamentTeamService } from "@/features/tournament_team/tournament_team.service";
import { TeamService } from "@/features/team/team.service";
import Bracket from "@/features/tournament_team/Bracket";

const TournamentDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const navigate = useNavigate();
    // route state may contain an initialPhase requested by the caller
    // e.g. HistoryPage passes { initialPhase: 'completed' }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const locationState: any = location.state;

    // Carico i dati del torneo
    const { data: tournament, isLoading, isError } = useQuery({
        queryKey: ['tournament', id],
        queryFn: () => TournamentService.get(Number(id)),
        enabled: !!id,
    });

    // Carico le iscrizioni al torneo e tutte le squadre per risolvere i nomi
    const { data: teams = [], isLoading: isLoadingTeams } = useQuery({
        queryKey: ['tournamentTeams', id],
        queryFn: () => TournamentTeamService.list(Number(id)),
        enabled: !!id,
    });

    const { data: allTeams = [], isLoading: isLoadingAllTeams } = useQuery({
        queryKey: ['teams'],
        queryFn: TeamService.list,
        enabled: !!id,
    });

    const { data: bracket, isLoading: isLoadingBracket } = useQuery({
        queryKey: ['bracket', id],
        queryFn: () => TournamentService.bracket(Number(id)),
        enabled: !!id,
    });

    if (isLoading || isLoadingTeams || isLoadingAllTeams || isLoadingBracket) return <p>Caricamento in corso...</p>;
    if (isError || !tournament) return <p>Errore nel caricamento del torneo.</p>;

    const showTeamsList = !bracket || (Array.isArray(bracket.round_1) && bracket.round_1.every((g: any) => !g.team_a_id && !g.team_b_id));

    return (
        <div className="w-full max-w-4xl mx-auto mt-8">
            {/* Header con bottone indietro e titolo */}
            <div className="flex items-center justify-between mb-6">
                <Button
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeft /> Indietro
                </Button>
                <h1 className="text-3xl font-bold text-center">{tournament.name_tournament}</h1>
                <div className="w-20">{/* Placeholder per allineamento */}</div>
            </div>

            {/* Squadre iscritte (mostrate solo se non esiste ancora un bracket popolato) */}
            {showTeamsList && (
                <div className="p-4 border rounded-md bg-gray-50">
                    <h2 className="font-bold text-xl mb-4">Squadre iscritte:</h2>
                    {teams.length === 0 ? (
                        <p>Nessuna squadra iscritta.</p>
                    ) : (
                        <ul className="list-disc list-inside">
                            {teams.map(tt => {
                                const team = allTeams.find(t => t.id === tt.team_id);
                                return (
                                    <li key={`${tt.tournament_id}-${tt.team_id}`}>
                                        {team ? team.team_name : `ID: ${tt.team_id}`}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            )}

            {/* Bracket */}
            <div className="mt-6 p-4 border rounded-md bg-gray-50">
                <div>
                    <Bracket tournamentId={Number(id)} initialPhase={locationState?.initialPhase} />
                </div>
            </div>
        </div>
    );
};

export default TournamentDetailPage;