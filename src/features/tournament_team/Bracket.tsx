import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { GameService } from "@/features/game/game.service";
import { TeamService } from "@/features/team/team.service";
import { TournamentService } from "@/features/tournament/tournament.service";
import { TournamentTeamService } from "@/features/tournament_team/tournament_team.service";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { Game } from "@/features/game/game.type";
import { Trophy } from "lucide-react";

type Phase = "quarter" | "semi" | "final" | "completed";

type Props = { tournamentId: number; initialPhase?: Phase | string };

export default function Bracket({ tournamentId, initialPhase }: Props) {
    const queryClient = useQueryClient();

    // Recupera TUTTE le partite e filtra quelle del torneo
    const { data: allGames = [], isLoading: gamesLoading } = useQuery({
        queryKey: ["games"],
        queryFn: () => GameService.list(),
    });

    const { data: teams = [], isLoading: teamsLoading } = useQuery({
        queryKey: ["teams"],
        queryFn: () => TeamService.list(),
    });

    const { data: tournament } = useQuery({
        queryKey: ["tournament", tournamentId],
        queryFn: () => TournamentService.getById(tournamentId),
    });

    const { data: tournamentTeams = [] } = useQuery({
        queryKey: ["tournamentTeams", tournamentId],
        queryFn: () => TournamentTeamService.list(tournamentId),
        enabled: !!tournamentId,
    });

    const [currentPhase, setCurrentPhase] = useState<Phase>(() => {
        // Prova prima a caricare da localStorage
        const storageKey = `bracket_${tournamentId}_phase`;
        const stored = localStorage.getItem(storageKey);
        if (stored) {
            return stored as Phase;
        }
        // usa la fase iniziale fornita (es. dalla pagina History), altrimenti 'quarter'
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const init: any = initialPhase;
        return (init ? (init as Phase) : "quarter");
    });
    const [localWinners, setLocalWinners] = useState<Record<number, number>>(() => {
        // Carica i vincitori da localStorage
        const storageKey = `bracket_${tournamentId}_winners`;
        const stored = localStorage.getItem(storageKey);
        return stored ? JSON.parse(stored) : {};
    });
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);

    // Salva currentPhase su localStorage quando cambia
    useEffect(() => {
        localStorage.setItem(`bracket_${tournamentId}_phase`, currentPhase);
    }, [currentPhase, tournamentId]);

    // Salva localWinners su localStorage quando cambiano (solo durante editing, non durante reset)
    useEffect(() => {
        localStorage.setItem(`bracket_${tournamentId}_winners`, JSON.stringify(localWinners));
    }, [localWinners, tournamentId]);

    // Rimuovi lo stato persistente quando il torneo è concluso
    useEffect(() => {
        if (currentPhase === "completed") {
            localStorage.removeItem(`bracket_${tournamentId}_phase`);
            localStorage.removeItem(`bracket_${tournamentId}_winners`);
        }
    }, [currentPhase, tournamentId]);

    // Filtra le partite del torneo corrente
    const tournamentGames = useMemo(() => {
        return allGames.filter((game: Game) => game.id_tournament === tournamentId);
    }, [allGames, tournamentId]);

    // Raggruppa le partite per round
    const gamesByRound = useMemo(() => {
        const grouped: Record<string, Game[]> = {
            '1': [],
            '2': [],
            '3': []
        };

        tournamentGames.forEach((game: Game) => {
            if (grouped[game.round]) {
                grouped[game.round].push(game);
            }
        });

        return grouped;
    }, [tournamentGames]);

    // Partite della fase corrente
    const phaseGames = useMemo(() => {
        if (currentPhase === "quarter") return gamesByRound['1'] || [];
        if (currentPhase === "semi") return gamesByRound['2'] || [];
        if (currentPhase === "final") return gamesByRound['3'] || [];
        return [];
    }, [gamesByRound, currentPhase]);

    // Mutation per giocare una partita
    const playGameMutation = useMutation({
        mutationFn: async ({ gameId, winnerId }: { gameId: number; winnerId: number }) => {
            return await GameService.play(gameId, winnerId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["games"] });
            queryClient.invalidateQueries({ queryKey: ["tournament", tournamentId] });
        }
    });

    const generateMutation = useMutation({
        mutationFn: async () => {
            return await TournamentService.generate(tournamentId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["games"] });
            queryClient.invalidateQueries({ queryKey: ["bracket", tournamentId] });
        }
    });

    // Non resettare automaticamente i winners al cambio di fase:
    // lo gestiamo esplicitamente in handleConfirm per preservare lo stato
    // quando si naviga avanti/indietro e per mantenere la persistenza su localStorage.

    const getTeamName = (teamId: number | null | undefined): string => {
        if (!teamId) return "In attesa...";
        const team = teams.find((t: any) => t.id === teamId);
        return team?.team_name ?? "Squadra Sconosciuta";
    };

    const selectWinner = (gameId: number, winnerId: number) => {
        setLocalWinners((prev) => ({ ...prev, [gameId]: winnerId }));
    };

    const handleConfirm = async () => {
        setShowConfirmDialog(false);

        try {
            // Gioca tutte le partite della fase corrente
            for (const game of phaseGames) {
                const winnerId = localWinners[game.id];
                if (winnerId) {
                    await playGameMutation.mutateAsync({ gameId: game.id, winnerId });
                }
            }

            // Aspetta un attimo per permettere al backend di aggiornare tutto
            await new Promise(resolve => setTimeout(resolve, 500));

            // Ricarica i dati
            await queryClient.invalidateQueries({ queryKey: ["games"] });
            await queryClient.invalidateQueries({ queryKey: ["tournament", tournamentId] });

            // Passa alla fase successiva e resetta i winners locali per la nuova fase
            let nextPhase: Phase = currentPhase;
            if (currentPhase === "quarter") nextPhase = "semi";
            else if (currentPhase === "semi") nextPhase = "final";
            else if (currentPhase === "final") nextPhase = "completed";

            setLocalWinners({});
            setCurrentPhase(nextPhase);
        } catch (error) {
            console.error("Errore durante il gioco delle partite:", error);
            alert("Si è verificato un errore durante il salvataggio dei risultati");
        }
    };

    const phaseTitle = {
        quarter: "Quarti di Finale",
        semi: "Semifinali",
        final: "Finale",
        completed: "Torneo Concluso"
    };

    const buttonLabel = {
        quarter: "Vai alle Semifinali",
        semi: "Vai alla Finale",
        final: "Concludi Torneo",
        completed: ""
    };

    // Verifica se tutte le partite della fase hanno un vincitore selezionato
    const allWinnersSelected = useMemo(() => {
        if (phaseGames.length === 0) return false;

        // Controlla che ogni partita abbia un vincitore selezionato
        return phaseGames.every((game: Game) => {
            return localWinners[game.id] !== undefined;
        });
    }, [phaseGames, localWinners]);

    if (gamesLoading || teamsLoading) {
        return (
            <div className="w-full max-w-3xl mx-auto py-8">
                <div className="text-center">Caricamento bracket...</div>
            </div>
        );
    }

    // PAGINA DI RIEPILOGO FINALE
    if (currentPhase === "completed") {
        const winnerTeamId = tournament?.tournament_winner_team_id;
        const winnerTeam = teams.find((t: any) => t.id === winnerTeamId);

        return (
            <div className="w-full max-w-5xl mx-auto py-8">
                {/* Header Vincitore */}
                <div className="mb-12 p-8 bg-linear-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-500">
                    <div className="flex items-center justify-center gap-4">
                        <Trophy className="w-16 h-16 text-green-600" />
                        <div className="text-center">
                            <p className="text-sm text-green-700 font-semibold mb-1">🏆 VINCITRICE DEL TORNEO 🏆</p>
                            <h1 className="text-4xl font-bold text-green-800">
                                {winnerTeam?.team_name || "Squadra Vincitrice"}
                            </h1>
                        </div>
                        <Trophy className="w-16 h-16 text-green-600" />
                    </div>
                </div>

                {/* Riepilogo tutte le partite */}
                <div className="space-y-12">
                    {/* Quarti di Finale */}
                    <div>
                        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
                            Quarti di Finale
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {gamesByRound['1'].map((game: Game) => (
                                <GameSummaryCard key={game.id} game={game} getTeamName={getTeamName} />
                            ))}
                        </div>
                    </div>

                    {/* Semifinali */}
                    <div>
                        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
                            Semifinali
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                            {gamesByRound['2'].map((game: Game) => (
                                <GameSummaryCard key={game.id} game={game} getTeamName={getTeamName} />
                            ))}
                        </div>
                    </div>

                    {/* Finale */}
                    <div>
                        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
                            Finale
                        </h2>
                        <div className="max-w-md mx-auto">
                            {gamesByRound['3'].map((game: Game) => (
                                <GameSummaryCard key={game.id} game={game} getTeamName={getTeamName} isFinale />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (phaseGames.length === 0) {
        return (
            <div className="w-full max-w-3xl mx-auto py-8">
                <div className="text-center text-gray-500 mb-4">
                    Nessuna partita trovata per questa fase
                </div>
                {tournamentTeams.length >= 8 ? (
                    <div className="flex justify-center">
                        <Button onClick={() => generateMutation.mutate()} disabled={generateMutation?.isPending}>
                            {generateMutation?.isPending ? 'Generazione in corso...' : 'Genera Bracket'}
                        </Button>
                    </div>
                ) : null}
            </div>
        );
    }

    return (
        <div className="w-full max-w-3xl mx-auto py-8">
            <h1 className="text-2xl font-bold text-center mb-8">{phaseTitle[currentPhase]}</h1>

            <div className="space-y-6">
                {phaseGames.map((game: Game) => {
                    const winnerId = localWinners[game.id];
                    const isTeamAWinner = winnerId === game.team_a_id;
                    const isTeamBWinner = winnerId === game.team_b_id;

                    // Se la partita è già stata giocata, mostra il vincitore dal backend
                    const isAlreadyPlayed = game.game_state === 'played';
                    const actualWinnerId = isAlreadyPlayed ? game.game_winner_team_id : winnerId;

                    return (
                        <div key={game.id} className="bg-white p-4 rounded-lg shadow-sm border">
                            <div className="text-xs text-gray-500 mb-3 text-center">
                                Partita #{game.id}
                                {isAlreadyPlayed && (
                                    <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 rounded">
                                        ✓ Giocata
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center justify-center gap-4">
                                <div
                                    onClick={() => !isAlreadyPlayed && game.team_a_id && selectWinner(game.id, game.team_a_id)}
                                    className={`
                                        w-52 h-12 flex items-center justify-center rounded border-2 font-semibold 
                                        transition-all
                                        ${!isAlreadyPlayed && game.team_a_id ? 'cursor-pointer hover:shadow-md' : 'cursor-not-allowed'}
                                        ${isTeamAWinner || (isAlreadyPlayed && actualWinnerId === game.team_a_id)
                                            ? "bg-green-200 border-green-500"
                                            : isTeamBWinner || (isAlreadyPlayed && actualWinnerId === game.team_b_id)
                                                ? "bg-red-100 border-red-300"
                                                : "bg-white border-gray-300"
                                        }
                                        ${!game.team_a_id ? 'opacity-50' : ''}
                                    `}
                                >
                                    {getTeamName(game.team_a_id)}
                                </div>

                                <span className="text-gray-400 font-bold">VS</span>

                                <div
                                    onClick={() => !isAlreadyPlayed && game.team_b_id && selectWinner(game.id, game.team_b_id)}
                                    className={`
                                        w-52 h-12 flex items-center justify-center rounded border-2 font-semibold 
                                        transition-all
                                        ${!isAlreadyPlayed && game.team_b_id ? 'cursor-pointer hover:shadow-md' : 'cursor-not-allowed'}
                                        ${isTeamBWinner || (isAlreadyPlayed && actualWinnerId === game.team_b_id)
                                            ? "bg-green-200 border-green-500"
                                            : isTeamAWinner || (isAlreadyPlayed && actualWinnerId === game.team_a_id)
                                                ? "bg-red-100 border-red-300"
                                                : "bg-white border-gray-300"
                                        }
                                        ${!game.team_b_id ? 'opacity-50' : ''}
                                    `}
                                >
                                    {getTeamName(game.team_b_id)}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-end mt-10">
                <Button
                    onClick={() => setShowConfirmDialog(true)}
                    disabled={!allWinnersSelected || playGameMutation.isPending}
                >
                    {playGameMutation.isPending ? "Salvataggio..." : buttonLabel[currentPhase]}
                </Button>
            </div>

            <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Conferma Risultati</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <p className="text-center text-gray-700">
                            {currentPhase === "final"
                                ? "Sei sicuro? Il torneo verrà concluso definitivamente."
                                : "Sei sicuro di voler salvare i risultati e passare alla fase successiva?"}
                        </p>
                        <div className="flex justify-end gap-2">
                            <Button
                                variant="ghost"
                                onClick={() => setShowConfirmDialog(false)}
                                disabled={playGameMutation.isPending}
                            >
                                Annulla
                            </Button>
                            <Button
                                onClick={handleConfirm}
                                disabled={playGameMutation.isPending}
                            >
                                {playGameMutation.isPending ? "Salvataggio..." : "Conferma"}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

// Componente per visualizzare il riepilogo di una partita
function GameSummaryCard({
    game,
    getTeamName,
    isFinale = false
}: {
    game: Game;
    getTeamName: (id: number | null | undefined) => string;
    isFinale?: boolean;
}) {
    const winnerTeamId = game.game_winner_team_id;

    return (
        <div className={`
            bg-white p-4 rounded-lg shadow-sm border-2
            ${isFinale ? 'border-yellow-400 bg-yellow-50' : 'border-gray-200'}
        `}>
            <div className="text-xs text-gray-500 mb-3 text-center">
                {isFinale && <span className="font-bold text-yellow-700">⭐ </span>}
                Partita #{game.id}
                {isFinale && <span className="font-bold text-yellow-700"> ⭐</span>}
            </div>

            <div className="flex items-center justify-center gap-3">
                <div className={`
                    flex-1 p-3 rounded border-2 font-semibold text-center
                    ${winnerTeamId === game.team_a_id
                        ? "bg-green-100 border-green-500 text-green-800"
                        : "bg-gray-50 border-gray-300 text-gray-600"
                    }
                `}>
                    {getTeamName(game.team_a_id)}
                    {winnerTeamId === game.team_a_id && <Trophy className="w-4 h-4 inline ml-2" />}
                </div>

                <span className="text-gray-400 font-bold text-sm">VS</span>

                <div className={`
                    flex-1 p-3 rounded border-2 font-semibold text-center
                    ${winnerTeamId === game.team_b_id
                        ? "bg-green-100 border-green-500 text-green-800"
                        : "bg-gray-50 border-gray-300 text-gray-600"
                    }
                `}>
                    {getTeamName(game.team_b_id)}
                    {winnerTeamId === game.team_b_id && <Trophy className="w-4 h-4 inline ml-2" />}
                </div>
            </div>
        </div>
    );
}