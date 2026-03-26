import { useForm } from "react-hook-form";
import { AxiosError } from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { Movie } from "moviewatchlist-shared";
import api from "../../api";
import styles from "./MovieForm.module.scss";

interface MovieFormData {
  title: string;
  releaseYear: number;
  overview?: string;
  genres?: string;
  runtime?: number;
  posterUrl?: string;
}

interface MovieFormProps {
  movie?: Movie | null;
  onCancel: () => void;
}

const MovieForm = ({ movie, onCancel }: MovieFormProps) => {
  const isEditing = !!movie;
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MovieFormData>({
    defaultValues: movie
      ? {
          title: movie.title,
          releaseYear: movie.releaseYear,
          overview: movie.overview ?? "",
          genres: movie.genres?.join(", ") ?? "",
          runtime: movie.runtime ?? undefined,
          posterUrl: movie.posterUrl ?? "",
        }
      : { releaseYear: new Date().getFullYear() },
  });

  const mutation = useMutation({
    mutationFn: async (data: MovieFormData) => {
      const payload = {
        ...data,
        genres: data.genres
          ? data.genres
              .split(",")
              .map((g) => g.trim())
              .filter(Boolean)
          : [],
      };

      if (isEditing) {
        return api.patch(`/movies/${movie.id}`, payload);
      }
      return api.post("/movies", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
      toast.success(isEditing ? "Фильм обновлен!" : "Фильм создан!");
      if (!isEditing) reset();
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
        {isEditing ? `Редактировать: ${movie.title}` : "Новый фильм"}
      </div>

      <form
        onSubmit={handleSubmit((data) => mutation.mutate(data))}
        className={styles.form}
      >
        <div className={styles.field}>
          <label className={styles.label}>Название</label>
          <input className={styles.input} {...register("title")} />
          {errors.title && (
            <span className={styles.error}>{errors.title.message}</span>
          )}
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label}>Год выпуска</label>
            <input
              className={styles.input}
              type="number"
              {...register("releaseYear")}
            />
            {errors.releaseYear && (
              <span className={styles.error}>
                {errors.releaseYear.message}
              </span>
            )}
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Длительность (мин)</label>
            <input
              className={styles.input}
              type="number"
              {...register("runtime")}
            />
            {errors.runtime && (
              <span className={styles.error}>{errors.runtime.message}</span>
            )}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Описание</label>
          <textarea className={styles.textarea} {...register("overview")} />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Жанры (через запятую)</label>
          <input className={styles.input} {...register("genres")} />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Постер (URL)</label>
          <input className={styles.input} {...register("posterUrl")} />
          {errors.posterUrl && (
            <span className={styles.error}>{errors.posterUrl.message}</span>
          )}
        </div>

        <div className={styles.buttons}>
          <button
            className={styles.submitBtn}
            type="submit"
            disabled={mutation.isPending}
          >
            {mutation.isPending
              ? "Сохранение..."
              : isEditing
                ? "Сохранить"
                : "Создать"}
          </button>
          <button
            className={styles.cancelBtn}
            type="button"
            onClick={onCancel}
          >
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
};

export default MovieForm;
