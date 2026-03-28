import { useState } from "react";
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
}

interface MovieFormProps {
  movie?: Movie | null;
  onCancel: () => void;
}

const MovieForm = ({ movie, onCancel }: MovieFormProps) => {
  const isEditing = !!movie;
  const queryClient = useQueryClient();
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(
    movie?.posterUrl ?? null
  );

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
        }
      : { releaseYear: new Date().getFullYear() },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setPosterFile(file);

    if (file) {
      const url = URL.createObjectURL(file);
      setPosterPreview(url);
    } else {
      setPosterPreview(movie?.posterUrl ?? null);
    }
  };

  const mutation = useMutation({
    mutationFn: async (data: MovieFormData) => {
      const formData = new FormData();

      formData.append("title", data.title);
      formData.append("releaseYear", String(data.releaseYear));
      if (data.overview) formData.append("overview", data.overview);
      if (data.runtime) formData.append("runtime", String(data.runtime));
      if (data.genres) {
        data.genres
          .split(",")
          .map((g) => g.trim())
          .filter(Boolean)
          .forEach((g) => formData.append("genres", g));
      }
      if (posterFile) {
        formData.append("poster", posterFile);
      }

      if (isEditing) {
        return api.patch(`/movies/${movie.id}`, formData);
      }
      return api.post("/movies", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
      toast.success(isEditing ? "Фильм обновлен!" : "Фильм создан!");
      if (!isEditing) {
        reset();
        setPosterFile(null);
        setPosterPreview(null);
      }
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
          <label className={styles.label}>Постер</label>
          <input
            className={styles.fileInput}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
          {posterPreview && (
            <img
              className={styles.posterPreview}
              src={posterPreview}
              alt="Превью постера"
            />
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
