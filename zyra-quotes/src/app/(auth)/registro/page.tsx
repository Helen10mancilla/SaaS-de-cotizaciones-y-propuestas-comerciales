"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function RegistroPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "No se pudo crear la cuenta");
      setLoading(false);
      return;
    }

    const login = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    setLoading(false);
    if (login?.error) {
      router.push("/login");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <form className="auth-card" onSubmit={onSubmit}>
      <h1>Crea tu cuenta</h1>
      <p className="auth-sub">Empieza a enviar cotizaciones profesionales.</p>

      <label>Tu nombre
        <input name="name" required minLength={2} autoComplete="name" />
      </label>
      <label>Nombre de tu empresa
        <input name="companyName" required minLength={2} autoComplete="organization" />
      </label>
      <label>Correo
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>Contraseña (mínimo 8 caracteres)
        <input name="password" type="password" required minLength={8} autoComplete="new-password" />
      </label>

      {error && <p className="auth-error">{error}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Creando..." : "Crear cuenta"}
      </button>
      <p className="auth-foot">¿Ya tienes cuenta? <Link href="/login">Inicia sesión</Link></p>
    </form>
  );
}