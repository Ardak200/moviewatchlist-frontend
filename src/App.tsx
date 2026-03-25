import { useState, useEffect } from "react";
import "./App.css";
import { MoviesList } from "./components/MoviesList";
import WatchlistForm from "./components/WatchlistForm";
import AuthForm from "./components/AuthForm";
import api from "./api";
import type { Movie } from "moviewatchlist-shared";

interface User {
  id: string;
  name: string;
  email: string;
}

const App = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  useEffect(() => {
    api.get("/auth/me")
      .then((res) => setUser(res.data.data.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie((prev) => (prev?.id === movie.id ? null : movie));
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      setSelectedMovie(null);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  if (loading) {
    return null;
  }

  if (!user) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <AuthForm onSuccess={setUser} />
      </div>
    );
  }

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h1>🍿 Movie Watchlist</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span>Привет, <strong>{user.name}</strong></span>
          <button onClick={handleLogout} style={{ padding: '6px 12px', background: '#95a5a6' }}>Выйти</button>
        </div>
      </header>

      <div className="layout">
        <div className="form-container">
          {selectedMovie ? (
            <>
              <h2>Добавить в список: {selectedMovie.title}</h2>
              <WatchlistForm movieId={selectedMovie.id} />
            </>
          ) : (
            <p>Выберите фильм из списка ниже</p>
          )}
        </div>
        <MoviesList
          onMovieClick={handleMovieClick}
          selectedMovieId={selectedMovie?.id}
        />
      </div>
    </div>
  );
};

export default App;
