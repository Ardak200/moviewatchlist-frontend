import { useEffect, useState } from "react";
import type { Movie } from "moviewatchlist-shared";

interface MoviesListProps {
  onMovieClick: (movie: Movie) => void;
  selectedMovieId?: string | null;
}

export const MoviesList = ({
  onMovieClick,
  selectedMovieId,
}: MoviesListProps) => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await fetch("http://localhost:5001/movies");
        const data = await response.json();
        setMovies(data);
      } catch (error) {
        console.error("Error loading movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  if (loading) return <div>Loading movies...</div>;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: "20px",
        padding: "20px",
      }}
    >
      {movies.map((movie) => (
        <div
          key={movie.id}
          onClick={() => onMovieClick(movie)}
          style={{
            border:
              movie.id === selectedMovieId
                ? "2px solid #3498db"
                : "1px solid #ccc",
            borderRadius: "8px",
            padding: "10px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            cursor: "pointer",
            backgroundColor: movie.id === selectedMovieId ? "#ebf5fb" : "white",
            transition: "all 0.2s ease",
          }}
        >
          <img
            src={
              movie.posterUrl || "https://placehold.co/200x300?text=No+Poster"
            }
            alt={movie.title}
            style={{ width: "100%", borderRadius: "4px" }}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://placehold.co/400x600?text=No+Poster";
            }}
          />
          <h3>
            {movie.title} ({movie.releaseYear})
          </h3>
          <p style={{ fontWeight: "bold", color: "#e74c3c" }}>
            ⭐ {movie.rating || "No rating"}
          </p>
          <p style={{ fontSize: "0.9em", color: "#555" }}>{movie.overview}</p>
        </div>
      ))}
    </div>
  );
};
