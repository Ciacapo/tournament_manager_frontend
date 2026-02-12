import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TournamentService } from "@/features/tournament/tournament.service"
import { TeamService } from "@/features/team/team.service"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, Trophy, Medal } from "lucide-react"
import { Link } from "react-router"
import { useMemo } from "react"

const HistoryPage = () => {
  const { data: tournaments = [], isPending: tournamentsLoading } = useQuery({
    queryKey: ['tournaments'],
    queryFn: TournamentService.list
  })

  const { data: teams = [], isPending: teamsLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: TeamService.list
  })

  // Filtra solo tornei conclusi
  const concludedTournaments = useMemo(() => {
    return tournaments.filter((t: any) => t.tournament_state === 'concluded')
  }, [tournaments])

  // Calcola la classifica delle squadre con più vittorie
  const topTeams = useMemo(() => {
    // Conta le vittorie per ogni squadra
    const victoryCounts: Record<number, { teamId: number; teamName: string; victories: number }> = {}

    concludedTournaments.forEach((tournament: any) => {
      const winnerId = tournament.tournament_winner_team_id
      if (winnerId) {
        const team = teams.find((t: any) => t.id === winnerId)
        if (team) {
          if (!victoryCounts[winnerId]) {
            victoryCounts[winnerId] = {
              teamId: winnerId,
              teamName: team.team_name,
              victories: 0
            }
          }
          victoryCounts[winnerId].victories++
        }
      }
    })

    // Converti in array e ordina per numero di vittorie
    return Object.values(victoryCounts)
      .sort((a, b) => b.victories - a.victories)
      .slice(0, 3) // Prendi solo i primi 3
  }, [concludedTournaments, teams])

  const getTeamName = (teamId: number | null | undefined): string => {
    if (!teamId) return "Squadra Sconosciuta"
    const team = teams.find((t: any) => t.id === teamId)
    return team?.team_name ?? "Squadra Sconosciuta"
  }

  const getTrophyIcon = (position: number) => {
    switch (position) {
      case 0: return <Trophy className="w-8 h-8 text-yellow-500" /> // Oro
      case 1: return <Trophy className="w-7 h-7 text-gray-400" /> // Argento
      case 2: return <Trophy className="w-6 h-6 text-amber-700" /> // Bronzo
      default: return null
    }
  }

  const getTrophyColor = (position: number) => {
    switch (position) {
      case 0: return "bg-yellow-50 border-yellow-400"
      case 1: return "bg-gray-50 border-gray-400"
      case 2: return "bg-amber-50 border-amber-600"
      default: return "bg-gray-50 border-gray-300"
    }
  }

  if (tournamentsLoading || teamsLoading) {
    return (
      <div className="w-full max-w-7xl mx-auto mt-8 p-6">
        <div className="text-center py-12">Caricamento...</div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-7xl mx-auto mt-8 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <Button variant={'ghost'} nativeButton={false} render={<Link to={'/'} />}>
          <ArrowLeft />Indietro
        </Button>
        <h1 className="font-bold text-center text-4xl">Albo d'Oro</h1>
        <div className="w-32"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lista Tornei Conclusi - 2/3 della larghezza */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold mb-6">Tornei Conclusi</h2>

          {concludedTournaments.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Trophy className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p className="text-xl">Nessun torneo concluso</p>
              <p className="text-sm mt-2">I tornei conclusi appariranno qui</p>
            </div>
          ) : (
            <div className="space-y-4">
              {concludedTournaments.map((tournament: any) => (
                <Card key={tournament.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Trophy className="w-5 h-5 text-yellow-600" />
                          <h3 className="font-bold text-lg">{tournament.name_tournament}</h3>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p>📍 {tournament.place}</p>
                          <p>📅 {new Date(tournament.date_tournament).toLocaleDateString('it-IT')}</p>
                          <p className="font-semibold text-green-700">
                            🏆 Vincitore: {getTeamName(tournament.tournament_winner_team_id)}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        nativeButton={false}
                        render={<Link to={`/tournaments/${tournament.id}`} state={{ initialPhase: 'completed' }} />}
                      >
                        Vedi Dettagli
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Classifica Top 3 - 1/3 della larghezza */}
        <div className="lg:col-span-1">
          <h2 className="text-2xl font-bold mb-6">Top 3 Squadre</h2>

          {topTeams.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">
                <Medal className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Nessuna classifica disponibile</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {topTeams.map((team, index) => (
                <Card
                  key={team.teamId}
                  className={`border-2 ${getTrophyColor(index)} transition-all hover:shadow-lg`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="shrink-0">
                        {getTrophyIcon(index)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate">
                          {team.teamName}
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1">
                          {team.victories} {team.victories === 1 ? 'vittoria' : 'vittorie'}
                        </p>
                      </div>
                      <div className={`
                        shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
                        ${index === 0 ? 'bg-yellow-500 text-white' : ''}
                        ${index === 1 ? 'bg-gray-400 text-white' : ''}
                        ${index === 2 ? 'bg-amber-700 text-white' : ''}
                      `}>
                        {index + 1}
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}

          {/* Statistiche Aggiuntive */}
          {concludedTournaments.length > 0 && (
            <Card className="mt-6 bg-linear-to-br from-blue-50 to-indigo-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-lg">Statistiche</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tornei conclusi:</span>
                    <span className="font-bold">{concludedTournaments.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Squadre vincitrici:</span>
                    <span className="font-bold">{topTeams.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default HistoryPage