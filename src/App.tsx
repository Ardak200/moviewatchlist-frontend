import { useState } from "react";
import { useAtom } from "jotai";
import { useQuery } from "@tanstack/react-query";
import type { Movie, PublicUser } from "moviewatchlist-shared";
import { userAtom } from "./store/atoms";
import api from "./api";
import AuthForm from "./components/AuthForm/AuthForm";
import Header from "./components/Header/Header";
import MoviesList from "./components/MoviesList/MoviesList";
import MovieForm from "./components/MovieForm/MovieForm";
import WatchlistForm from "./components/WatchlistForm/WatchlistForm";
import Watchlist from "./components/Watchlist/Watchlist";
import styles from "./App.module.scss";

type Tab = "movies" | "watchlist";
type SidePanel =
  | { type: "create" }
  | { type: "edit"; movie: Movie }
  | { type: "addToWatchlist"; movie: Movie }
  | null;

const App = () => {
  const [user, setUser] = useAtom(userAtom);
  const [activeTab, setActiveTab] = useState<Tab>("movies");
  const [sidePanel, setSidePanel] = useState<SidePanel>(null);
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);

  const { isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const { data } = await api.get<{ data: { user: PublicUser } }>(
        "/auth/me",
      );
      setUser(data.data.user);
      return data.data.user;
    },
    retry: false,
  });

  const handleLogout = () => {
    setUser(null);
    setSidePanel(null);
    setSelectedMovieId(null);
  };

  const handleMovieClick = (movie: Movie) => {
    if (selectedMovieId === movie.id) {
      setSelectedMovieId(null);
      setSidePanel(null);
    } else {
      setSelectedMovieId(movie.id);
      setSidePanel({ type: "addToWatchlist", movie });
    }
  };

  if (isLoading) return null;

  if (!user) {
    return (
      <div className={styles.authPage}>
        <AuthForm onSuccess={setUser} />
      </div>
    );
  }

  return (
    <div className={styles.app}>
      <Header user={user} onLogout={handleLogout} />

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === "movies" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("movies")}
        >
          Фильмы
        </button>
        <button
          className={`${styles.tab} ${activeTab === "watchlist" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("watchlist")}
        >
          Мой список
        </button>
        <button
          className={`${styles.tab} ${sidePanel?.type === "create" ? styles.tabActive : ""}`}
          onClick={() => setSidePanel({ type: "create" })}
        >
          + Добавить фильм
        </button>
      </div>

      <div className={styles.content}>
        {activeTab === "movies" ? (
          <MoviesList
            user={user}
            selectedMovieId={selectedMovieId}
            onMovieClick={handleMovieClick}
            onEditMovie={(movie) => setSidePanel({ type: "edit", movie })}
          />
        ) : (
          <Watchlist />
        )}

        {sidePanel?.type === "create" && (
          <MovieForm onCancel={() => setSidePanel(null)} />
        )}
        {sidePanel?.type === "edit" && (
          <MovieForm
            key={sidePanel.movie.id}
            movie={sidePanel.movie}
            onCancel={() => setSidePanel(null)}
          />
        )}
        {sidePanel?.type === "addToWatchlist" && (
          <WatchlistForm
            movieId={sidePanel.movie.id}
            movieTitle={sidePanel.movie.title}
          />
        )}
      </div>
    </div>
  );
};

export default App;
