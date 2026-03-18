import { useEffect } from "react";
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
  }, [movieId, setValue]);

  const onSubmit: SubmitHandler<addToWatchlistType> = (data) => {
    console.log("Submitting watchlist item:", data);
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
        <input {...register("notes")} />
        {errors.notes && <span className="error">{errors.notes.message}</span>}
      </div>

      <button type="submit">Отправить</button>
    </form>
  );
};

export default WatchlistForm;
