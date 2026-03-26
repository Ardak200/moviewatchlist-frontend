import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { WatchlistItem, Movie } from "moviewatchlist-shared";
import api from "../../api";
import styles from "./Watchlist.module.scss";

type WatchlistItemWithMovie = WatchlistItem & { movie: Movie };

const statusStyles: Record<string, string> = {
  PLANNED: styles.statusPlanned,
  WATCHING: styles.statusWatching,
  COMPLETED: styles.statusCompleted,
  DROPPED: styles.statusDropped,
};

const statusLabels: Record<string, string> = {
  PLANNED: "Планируется",
  WATCHING: "Смотрю",
  COMPLETED: "Просмотрено",
  DROPPED: "Отброшено",
};

const Watchlist = () => {
  const queryClient = useQueryClient();

  const { data: watchlist = [] } = useQuery({
    queryKey: ["watchlist"],
    queryFn: async () => {
      const { data } = await api.get<{
        status: string;
        data: { watchlist: WatchlistItemWithMovie[] };
      }>("/watchlist");
      return data.data.watchlist;
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/watchlist/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
      toast.success("Убрано из списка");
    },
    onError: () => toast.error("Не удалось убрать из списка"),
  });

  return (
    <div className={styles.wrapper}>
      <div className={styles.title}>Мой список ({watchlist.length})</div>

      {watchlist.length === 0 ? (
        <div className={styles.empty}>
          Список пуст. Выберите фильм и добавьте его.
        </div>
      ) : (
        <div className={styles.list}>
          {watchlist.map((item) => (
            <div key={item.id} className={styles.item}>
              <div className={styles.itemInfo}>
                <div className={styles.movieName}>{item.movie.title}</div>
                <div className={styles.itemMeta}>
                  <span className={`${styles.status} ${statusStyles[item.status]}`}>
                    {statusLabels[item.status]}
                  </span>
                  {item.rating && (
                    <span className={styles.rating}>{item.rating}/10</span>
                  )}
                </div>
                {item.notes && (
                  <div className={styles.notes}>{item.notes}</div>
                )}
              </div>
              <button
                className={styles.removeBtn}
                onClick={() => removeMutation.mutate(item.id)}
              >
                Убрать
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Watchlist;
