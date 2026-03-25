import { useState } from "react";
import { AxiosError } from "axios";
import api from "../api";

interface AuthFormProps {
  onSuccess: (user: { id: string; name: string; email: string }) => void;
}

const AuthForm = ({ onSuccess }: AuthFormProps) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const endpoint = isLogin ? "/auth/login" : "/auth/register";

    try {
      const { data: result } = await api.post(endpoint, formData);
      onSuccess(result.data.user);
    } catch (err) {
      const message = err instanceof AxiosError
        ? err.response?.data?.error ?? err.message
        : "Something went wrong";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <h2>{isLogin ? "Вход" : "Регистрация"}</h2>
      <form onSubmit={handleSubmit} className="form">
        {!isLogin && (
          <div className="form-field">
            <label>Имя</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
        )}
        <div className="form-field">
          <label>Email</label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
        </div>
        <div className="form-field">
          <label>Пароль</label>
          <input
            type="password"
            required
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
          />
        </div>
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Загрузка..." : isLogin ? "Войти" : "Создать аккаунт"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <button
        className="link-btn"
        onClick={() => setIsLogin(!isLogin)}
        style={{
          background: "none",
          border: "none",
          color: "#3498db",
          marginTop: "10px",
          cursor: "pointer",
        }}
      >
        {isLogin
          ? "Нет аккаунта? Зарегистрируйтесь"
          : "Уже есть аккаунт? Войти"}
      </button>
    </div>
  );
};

export default AuthForm;
