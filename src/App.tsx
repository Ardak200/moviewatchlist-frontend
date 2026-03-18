import { useState } from "react";
import "./App.css";
import { MoviesList } from "./components/MoviesList";
import WatchlistForm from "./components/WatchlistForm";
import type { Movie } from "moviewatchlist-shared";

const App = () => {
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie((prev) => (prev?.id === movie.id ? null : movie));
  };

  return (
    <div className="container">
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
