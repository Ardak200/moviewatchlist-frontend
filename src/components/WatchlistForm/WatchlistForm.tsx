import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import {
  addToWatchlistSchema,
  type addToWatchlistType,
} from "../../types/addToWatchlist";
import api from "../../api";
import styles from "./WatchlistForm.module.scss";

interface WatchlistFormProps {
  movieId: string;
  movieTitle: string;
}

const WatchlistForm = ({ movieId, movieTitle }: WatchlistFormProps) => {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<addToWatchlistType>({
    resolver: zodResolver(addToWatchlistSchema),
    defaultValues: { movieId },
  });

  useEffect(() => {
    setValue("movieId", movieId);
  }, [movieId, setValue]);

  const mutation = useMutation({
    mutationFn: (data: addToWatchlistType) => api.post("/watchlist", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
      toast.success("Добавлено в список!");
    },
    onError: (err) => {
      const text =
        err instanceof AxiosError
          ? err.response?.data?.error ?? err.message
          : "Ошибка";
      toast.error(text);
    },
  });

  return (
    <div className={styles.wrapper}>
      <div className={styles.title}>
        Добавить в список: <span className={styles.movieTitle}>{movieTitle}</span>
      </div>

      <form
        onSubmit={handleSubmit((data) => mutation.mutate(data))}
        className={styles.form}
      >
        <input type="hidden" {...register("movieId")} />

        <div className={styles.field}>
          <label className={styles.label}>Статус</label>
          <select className={styles.select} {...register("status")}>
            <option value="PLANNED">Планируется</option>
            <option value="WATCHING">Просматривается</option>
            <option value="COMPLETED">Просмотрено</option>
            <option value="DROPPED">Отброшено</option>
          </select>
          {errors.status && (
            <span className={styles.error}>{errors.status.message}</span>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Рейтинг (1-10)</label>
          <input
            className={styles.input}
            type="number"
            min={1}
            max={10}
            {...register("rating", { valueAsNumber: true })}
          />
          {errors.rating && (
            <span className={styles.error}>{errors.rating.message}</span>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Заметки</label>
          <textarea className={styles.textarea} {...register("notes")} rows={2} />
          {errors.notes && (
            <span className={styles.error}>{errors.notes.message}</span>
          )}
        </div>

        <button
          className={styles.submitBtn}
          type="submit"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Добавление..." : "Добавить в список"}
        </button>
      </form>
    </div>
  );
};

export default WatchlistForm;
