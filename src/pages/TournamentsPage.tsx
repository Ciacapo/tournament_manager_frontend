import { Button } from "@/components/ui/button"
import TournamentCreateButton from "@/features/tournament/TournamentCreateButton"
import TournamentList from "@/features/tournament/TournamentList"

import { ArrowLeft } from "lucide-react"
import { Link } from "react-router"

const TournamentsPage = () => {
  return (
    <div className="w-full max-w-4xl mx-auto mt-8">
      <div className="flex items-center justify-between">
        <Button variant={'ghost'} nativeButton={false} render={<Link to={'/'} />}>
          <ArrowLeft />Indietro
        </Button>
        <h1 className="font-bold text-center text-4xl mb-6">Tutti i tornei</h1>
        <TournamentCreateButton />
      </div>
      <TournamentList />
    </div>
  )
}

export default TournamentsPage