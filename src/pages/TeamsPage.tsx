import { Button } from "@/components/ui/button"
import TeamList from "@/features/team/TeamList"
import { ArrowLeft } from "lucide-react"
import { Link } from "react-router"

const TeamsPage = () => {
  return (
    <div className="w-full max-w-4xl mx-auto mt-8 pb-10">
      <div className="flex items-center justify-between mb-6">
        <Button variant={'ghost'} nativeButton={false} render={<Link to={'/'} />}>
          <ArrowLeft />Indietro
        </Button>
        <h1 className="font-bold text-center text-4xl">Tutte le squadre</h1>
        <div className="w-24">{/* Placeholder per allineamento */}</div>
      </div>
      <TeamList />
    </div>
  )
}

export default TeamsPage