import type { Movie } from "moviewatchlist-shared";
import styles from "./MovieCard.module.scss";

interface MovieCardProps {
  movie: Movie;
  isSelected: boolean;
  canModify: boolean;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const MovieCard = ({
  movie,
  isSelected,
  canModify,
  onClick,
  onEdit,
  onDelete,
}: MovieCardProps) => {
  return (
    <div
      className={`${styles.card} ${isSelected ? styles.selected : ""}`}
      onClick={onClick}
    >
      <img
        className={styles.poster}
        src={movie.posterUrl || "https://placehold.co/400x600/1a1d27/2e3140?text=No+Poster"}
        alt={movie.title}
        onError={(e) => {
          (e.target as HTMLImageElement).src =
            "https://placehold.co/400x600/1a1d27/2e3140?text=No+Poster";
        }}
      />
      <div className={styles.info}>
        <div className={styles.title}>{movie.title}</div>
        <div className={styles.meta}>
          <span>{movie.releaseYear}</span>
          {movie.rating && (
            <span className={styles.rating}>{movie.rating}</span>
          )}
          {movie.runtime && <span>{movie.runtime} мин</span>}
        </div>
        {movie.overview && (
          <div className={styles.overview}>{movie.overview}</div>
        )}
      </div>
      {canModify && (
        <div className={styles.actions}>
          <button
            className={styles.editBtn}
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
          >
            Изменить
          </button>
          <button
            className={styles.deleteBtn}
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            Удалить
          </button>
        </div>
      )}
    </div>
  );
};

export default MovieCard;
