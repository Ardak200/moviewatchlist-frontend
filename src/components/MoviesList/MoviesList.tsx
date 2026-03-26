import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { Movie, PublicUser } from "moviewatchlist-shared";
import api from "../../api";
import MovieCard from "../MovieCard/MovieCard";
import styles from "./MoviesList.module.scss";

interface MoviesListProps {
  user: PublicUser;
  selectedMovieId?: string | null;
  onMovieClick: (movie: Movie) => void;
  onEditMovie: (movie: Movie) => void;
}

const MoviesList = ({
  user,
  selectedMovieId,
  onMovieClick,
  onEditMovie,
}: MoviesListProps) => {
  const queryClient = useQueryClient();

  const { data: movies = [], isLoading } = useQuery({
    queryKey: ["movies"],
    queryFn: async () => {
      const { data } = await api.get<Movie[]>("/movies");
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/movies/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
      toast.success("Фильм удален");
    },
    onError: () => toast.error("Не удалось удалить фильм"),
  });

  const canModify = (movie: Movie) =>
    user.role === "Admin" || movie.createdBy === user.id;

  if (isLoading) return <div className={styles.loading}>Загрузка фильмов...</div>;

  if (movies.length === 0) {
    return <div className={styles.empty}>Фильмов пока нет. Добавьте первый!</div>;
  }

  return (
    <div className={styles.grid}>
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          isSelected={movie.id === selectedMovieId}
          canModify={canModify(movie)}
          onClick={() => onMovieClick(movie)}
          onEdit={() => onEditMovie(movie)}
          onDelete={() => {
            if (confirm("Удалить этот фильм?")) {
              deleteMutation.mutate(movie.id);
            }
          }}
        />
      ))}
    </div>
  );
};

export default MoviesList;
