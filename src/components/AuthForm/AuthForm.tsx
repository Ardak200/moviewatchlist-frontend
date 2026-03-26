import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import type { PublicUser } from "moviewatchlist-shared";
import api from "../../api";
import styles from "./AuthForm.module.scss";

const authSchema = z.object({
  name: z.string().min(2, "Минимум 2 символа").optional().or(z.literal("")),
  email: z.string().email("Некорректный email"),
  password: z.string().min(1, "Введите пароль"),
});

type AuthData = z.infer<typeof authSchema>;

interface AuthFormProps {
  onSuccess: (user: PublicUser) => void;
}

const AuthForm = ({ onSuccess }: AuthFormProps) => {
  const [isLogin, setIsLogin] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AuthData>({
    resolver: zodResolver(authSchema),
  });

  const onSubmit = async (data: AuthData) => {
    const endpoint = isLogin ? "/auth/login" : "/auth/register";

    try {
      const { data: result } = await api.post(endpoint, data);
      onSuccess(result.data.user);
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? err.response?.data?.error ?? err.message
          : "Что-то пошло не так";
      toast.error(message);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    reset();
  };

  return (
    <div className={styles.wrapper}>
      <h2 className={styles.title}>{isLogin ? "Вход" : "Регистрация"}</h2>

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        {!isLogin && (
          <div className={styles.field}>
            <label className={styles.label}>Имя</label>
            <input className={styles.input} {...register("name")} />
            {errors.name && (
              <span className={styles.error}>{errors.name.message}</span>
            )}
          </div>
        )}

        <div className={styles.field}>
          <label className={styles.label}>Email</label>
          <input className={styles.input} type="email" {...register("email")} />
          {errors.email && (
            <span className={styles.error}>{errors.email.message}</span>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Пароль</label>
          <input
            className={styles.input}
            type="password"
            {...register("password")}
          />
          {errors.password && (
            <span className={styles.error}>{errors.password.message}</span>
          )}
        </div>

        <button className={styles.submitBtn} type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Загрузка..."
            : isLogin
              ? "Войти"
              : "Создать аккаунт"}
        </button>
      </form>

      <button className={styles.toggleBtn} onClick={toggleMode}>
        {isLogin
          ? "Нет аккаунта? Зарегистрируйтесь"
          : "Уже есть аккаунт? Войти"}
      </button>
    </div>
  );
};

export default AuthForm;
