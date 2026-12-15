"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: String(form.get("email")),
      password: String(form.get("password")),
      redirect: false,
    });

    setLoading(false);
    if (res?.error) {
      setError("Correo o contraseña incorrectos");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form className="auth-card" onSubmit={onSubmit}>
      <h1>Inicia sesión</h1>
      <p className="auth-sub">Entra a tu panel de cotizaciones.</p>

      <label>Correo
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>Contraseña
        <input name="password" type="password" required autoComplete="current-password" />
      </label>

      {error && <p className="auth-error">{error}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Entrando..." : "Entrar"}
      </button>
      <p className="auth-foot">¿No tienes cuenta? <Link href="/registro">Regístrate</Link></p>
    </form>
  );
}