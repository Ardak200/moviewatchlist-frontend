import type { PublicUser } from "moviewatchlist-shared";
import toast from "react-hot-toast";
import api from "../../api";
import styles from "./Header.module.scss";

interface HeaderProps {
  user: PublicUser;
  onLogout: () => void;
}

const Header = ({ user, onLogout }: HeaderProps) => {
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      onLogout();
    } catch {
      toast.error("Не удалось выйти");
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.logo}>Movie Watchlist</div>
      <div className={styles.userInfo}>
        <span className={styles.userName}>{user.name}</span>
        <span
          className={`${styles.role} ${user.role === "Admin" ? styles.roleAdmin : ""}`}
        >
          {user.role}
        </span>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          Выйти
        </button>
      </div>
    </header>
  );
};

export default Header;
