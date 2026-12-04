import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Sparkle } from "@phosphor-icons/react";
import Loader from "../../components/ui/Loader";
import { useToast } from "../../components/ui/Toast";
import styles from "../../styles/pages/Login.module.css";
import config from "../../config";

export default function Login() {
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Missing information", {
        description: "Enter your email and password.",
      });
      return;
    }

    setLoading(true);
    try {
      // POST so the password travels in the body, not the URL
      const res = await axios.post(`${config.baseApi}/authentication/login`, {
        user_name: email.trim(),
        pass_word: password,
      });

      if (res.data && !res.data.error) {
        localStorage.setItem("user", JSON.stringify(res.data));
        navigate("/dashboard", { replace: true });
        return;
      }

      toast.error("Unable to sign in", {
        description: res.data?.error || "Try again.",
      });
    } catch (err) {
      if (err.response) {
        const { status } = err.response;
        if (status === 400) {
          toast.error("Missing information", {
            description: "Enter your email and password.",
          });
        } else if (status === 401 || status === 404) {
          toast.error("Sign in failed", {
            description: "Email or password is incorrect. Try again.",
          });
        } else if (status === 403) {
          toast.error("Account inactive", {
            description: "Contact the administrator to reactivate it.",
          });
        } else {
          toast.error("Server error", {
            description: "Something went wrong on the server. Try again later.",
          });
        }
      } else {
        toast.error("Connection error", {
          description:
            "Unable to connect to the server. Check your internet and try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      {/* Brand panel */}
      <aside className={styles.brand}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>
            <Sparkle size={18} weight="fill" />
          </span>
          <span className={styles.logoText}>Adrian Templates</span>
        </div>
        <div className={styles.art} aria-hidden="true">
          <span className={styles.circlePurple} />
          <span className={styles.circleDark} />
          <span className={styles.circleLime} />
        </div>

        <p className={styles.tagline}>
          Take control of your health, one day at a time.
        </p>
      </aside>

      {/* Form panel */}
      <main className={styles.formPanel}>
        <form className={styles.card} onSubmit={handleSubmit} noValidate>
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.subtitle}>Sign in to open your dashboard.</p>

          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <input
              type="email"
              className={styles.input}
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Password</span>
            <div className={styles.passwordWrap}>
              <input
                type={showPassword ? "text" : "password"}
                className={styles.input}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={styles.toggle}
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          <div className={styles.row}></div>

          <button type="submit" className={styles.submit} disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>

          {loading && <Loader label="Signing in" />}
        </form>

        <footer className={styles.footer}>by Adrian Ventura</footer>
      </main>
    </div>
  );
}
