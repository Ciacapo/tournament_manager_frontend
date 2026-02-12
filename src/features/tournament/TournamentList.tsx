import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { EyeIcon } from "lucide-react"
import { TournamentService } from "./tournament.service"
// no local state required

const TournamentList = () => {

  const {
    data: tournaments = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["tournaments"],
    queryFn: TournamentService.list,
  })



  if (isPending) {
    return <p>Caricamento tornei...</p>
  }

  if (isError) {
    return <p>Errore nel caricamento dei tornei</p>
  }

  // Filtra solo tornei con stato 'setup' o 'in_progress'
  const visibleTournaments = tournaments.filter(
    (t: any) => t.tournament_state === 'setup' || t.tournament_state === 'in_progress'
  )

  if (!visibleTournaments.length) {
    return <p>Nessun Torneo</p>
  }

  return (
    <div>
      <Table>
        <TableCaption>Elenco di tutti i tornei che si stanno disputando</TableCaption>

        <TableHeader>
          <TableRow>
            <TableHead>Nome torneo</TableHead>
            <TableHead>Stato</TableHead>
            <TableHead className="text-right">Visualizza</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {visibleTournaments.map((tournament) => (
            <TableRow key={tournament.id}>
              <TableCell className="font-medium">
                {tournament.name_tournament}
              </TableCell>

              <TableCell>
                {tournament.tournament_state}
              </TableCell>

              <TableCell className="text-right flex gap-2 justify-end">
                <Button variant="secondary" size="sm" nativeButton={false} render={<Link to={`/tournaments/${tournament.id}`} />}>
                  <EyeIcon className="w-4 h-4 mr-1" />
                  Apri
                </Button>

                {/* Delete disabled for tournaments once started */}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default TournamentList