import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { TeamService } from "@/features/team/team.service"
import { TournamentService } from "./tournament.service"
import type { Team } from "@/features/team/team.type"
import { TournamentTeamService } from "../tournament_team/tournament_team.service"
import { PlusIcon } from "lucide-react"

const TournamentCreateButton = () => {
    const queryClient = useQueryClient()

    const [open, setOpen] = useState(false)
    const [name, setName] = useState("")
    const [place, setPlace] = useState("")
    const [date, setDate] = useState("")
    const [selectedTeams, setSelectedTeams] = useState<number[]>([])

    // Squadre disponibili per il torneo
    const { data: teams = [] } = useQuery({
        queryKey: ["teams"],
        queryFn: TeamService.list,
        enabled: open, // carica solo quando apro la dialog
    })

    // Mutation per creare il torneo e associare le squadre
    const createTournamentMutation = useMutation({
        mutationFn: TournamentService.create,
        onSuccess: async (tournament) => {
            // associa le squadre al torneo
            await Promise.all(
                selectedTeams.map((teamId) =>
                    TournamentTeamService.create({
                        data: {
                            tournament_id: tournament.id,
                            team_id: teamId,
                            team_state: "in_game",
                        },
                    })
                )
            )

            // se sono state selezionate esattamente 8 squadre, genera il bracket sul backend
            if (selectedTeams.length === 8) {
                try {
                    await TournamentService.generate(tournament.id);
                    queryClient.invalidateQueries({ queryKey: ["bracket", tournament.id] });
                } catch (e) {
                    // ignoro l'errore lato client, il backend gestirà la validazione
                    console.error('Errore generazione bracket', e);
                }
            }

            queryClient.invalidateQueries({ queryKey: ["tournaments"] })
            setOpen(false)
            resetForm()
        },
    })

    const resetForm = () => {
        setName("")
        setPlace("")
        setDate("")
        setSelectedTeams([])
    }

    const toggleTeam = (teamId: number) => {
        setSelectedTeams((prev) =>
            prev.includes(teamId)
                ? prev.filter((id) => id !== teamId)
                : [...prev, teamId]
        )
    }

    const handleCreate = () => {
        if (!name || !date || selectedTeams.length < 2) return

        createTournamentMutation.mutate({
            data: {
                name_tournament: name,
                place,
                date_tournament: date,
                tournament_state: "setup",
            },
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>
                <Button>
                    <PlusIcon />
                    Nuovo Torneo
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Crea nuovo torneo</DialogTitle>
                </DialogHeader>

                {/* DATI TORNEO */}
                <div className="flex flex-col gap-3">
                    <Input
                        placeholder="Nome torneo"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <Input
                        placeholder="Luogo"
                        value={place}
                        onChange={(e) => setPlace(e.target.value)}
                    />
                    <Input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>

                {/* LISTA SQUADRE */}
                <div className="mt-4">
                    <p className="font-semibold mb-2">Seleziona squadre</p>

                    <div className="max-h-48 overflow-y-auto flex flex-col gap-2">
                        {teams.map((team: Team) => (
                            <label
                                key={team.id}
                                className="flex items-center gap-2 cursor-pointer"
                            >
                                <Checkbox
                                    checked={selectedTeams.includes(team.id)}
                                    onCheckedChange={() => toggleTeam(team.id)}
                                />
                                {team.team_name}
                            </label>
                        ))}
                    </div>
                </div>

                {/* ACTIONS */}
                <div className="flex justify-end gap-2 mt-4">
                    <Button variant="ghost" onClick={() => setOpen(false)}>
                        Annulla
                    </Button>
                    <Button
                        onClick={handleCreate}
                        disabled={createTournamentMutation.isPending}
                    >
                        Conferma
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default TournamentCreateButton