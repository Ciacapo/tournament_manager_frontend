import { Button } from "@/components/ui/button"
import { Link, Outlet } from "react-router"

const MainLayout = () => {
    return (

        // Outlet di react-router per far vedere i children dentro a layout
        <>
            {/*  <header className="container p-4 text-center mx-auto">
                The Secret Tournament
            </header> */}
            {/* Contenuto delle pagine */}
            <main className="overflow-hidden">
                <Outlet />
            </main>

            {/* Bottoni in basso */}
            <nav className="fixed bottom-6 p-10 left-1/2 -translate-x-1/2 flex gap-16">
                <Button
                    nativeButton={false}
                    render={<Link to={'/teams'} />}
                    className="
                        px-12 py-7
                        text-lg font-semibold tracking-wide
                        rounded-2xl
                        bg-primary text-primary-foreground
                        transition-all duration-300 ease-out
                        hover:-translate-y-1
                        hover:scale-105
                        hover:shadow-[0_0_30px_var(--color-primary)]
                        active:scale-95
                    "
                >
                    SQUADRE
                </Button>

                <Button
                    nativeButton={false}
                    render={<Link to={'/tournaments'} />}
                    className="
                        px-12 py-7
                        text-lg font-semibold tracking-wide
                        rounded-2xl
                        bg-primary text-primary-foreground
                        transition-all duration-300 ease-out
                        hover:-translate-y-1
                        hover:scale-105
                        hover:shadow-[0_0_30px_var(--color-primary)]
                        active:scale-95
                    "
                >
                    TORNEO
                </Button>

                <Button
                    nativeButton={false}
                    render={<Link to={'/history'} />}
                    className="
                        px-12 py-7
                        text-lg font-semibold tracking-wide
                        rounded-2xl
                        bg-primary text-primary-foreground
                        transition-all duration-300 ease-out
                        hover:-translate-y-1
                        hover:scale-105
                        hover:shadow-[0_0_30px_var(--color-primary)]
                        active:scale-95
                    "
                >
                    ALBO D'ORO
                </Button>
            </nav>
        </>
    )
}

export default MainLayout