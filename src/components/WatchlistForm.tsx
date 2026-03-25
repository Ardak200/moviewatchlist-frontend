import { useEffect, useState } from "react";
import { AxiosError } from "axios";
import api from "../api";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  addToWatchlistSchema,
  type addToWatchlistType,
} from "../types/addToWatchlist";

interface WatchlistFormProps {
  movieId: string;
}

const WatchlistForm = ({ movieId }: WatchlistFormProps) => {
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<addToWatchlistType>({
    resolver: zodResolver(addToWatchlistSchema),
    defaultValues: {
      movieId: movieId,
    },
  });

  useEffect(() => {
    setValue("movieId", movieId);
    setMessage(null); // Сбрасываем сообщение при смене фильма
  }, [movieId, setValue]);

  const onSubmit: SubmitHandler<addToWatchlistType> = async (data) => {
    setIsLoading(true);
    setMessage(null);

    try {
      await api.post("/watchlist", data);
      setMessage({ text: "Фильм успешно добавлен в список!", type: "success" });
    } catch (error) {
      const text = error instanceof AxiosError
        ? error.response?.data?.error ?? error.message
        : "Ошибка при добавлении";
      setMessage({ text, type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="form">
      <input type="hidden" {...register("movieId")} />

      <div className="form-field">
        <label htmlFor="rating">Рейтинг</label>
        <input
          {...register("rating", { valueAsNumber: true })}
          type="number"
          max={10}
          min={1}
        />
        {errors.rating && (
          <span className="error">{errors.rating.message}</span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="status">Статус</label>
        <select {...register("status")}>
          <option value="PLANNED">Планируется</option>
          <option value="WATCHING">Просматривается</option>
          <option value="COMPLETED">Просмотрено</option>
          <option value="DROPPED">Отбросено</option>
        </select>
        {errors.status && (
          <span className="error">{errors.status.message}</span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="notes">Заметки</label>
        <textarea {...register("notes")} rows={3} style={{ width: "100%" }} />
        {errors.notes && <span className="error">{errors.notes.message}</span>}
      </div>

      <button type="submit" disabled={isLoading}>
        {isLoading ? "Добавление..." : "Добавить в список"}
      </button>

      {message && (
        <div
          className={`message ${message.type}`}
          style={{
            marginTop: "10px",
            padding: "10px",
            borderRadius: "4px",
            backgroundColor: message.type === "success" ? "#d4edda" : "#f8d7da",
            color: message.type === "success" ? "#155724" : "#721c24",
          }}
        >
          {message.text}
        </div>
      )}
    </form>
  );
};

export default WatchlistForm;
