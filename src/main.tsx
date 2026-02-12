import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import MainLayout from "./layouts/MainLayout";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css"
import MainPage from "./pages/MainPage";
import TeamsPage from "./pages/TeamsPage";
import HistoryPage from "./pages/HistoryPage";
import TournamentsPage from "./pages/TournamentsPage";
import TournamentDetailPage from "./pages/TournamentDetailPage";

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <MainPage />
      }
    ]
  },
  {
    path: '/teams',
    element: <TeamsPage />
  },
  {
    path: '/tournaments',
    element: <TournamentsPage />
  },
  {
    path: '/history',
    element: <HistoryPage />
  },
  {
    path: '/tournaments/:id',
    element: <TournamentDetailPage />
  }
])

const queryClient = new QueryClient()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider>
  </StrictMode>
)
