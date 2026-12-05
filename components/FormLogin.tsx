"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/firebase";
import { LogIn, Loader2 } from "lucide-react";

interface FormLoginProps {
  onSuccess?: () => void;
}

export default function FormLogin({ onSuccess }: FormLoginProps) {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [senha, setSenha] = useState<string>("");
  const [erro, setErro] = useState<string>("");
  const [enviando, setEnviando] = useState<boolean>(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErro("");
    setEnviando(true);

    try {
      const cred = await signInWithEmailAndPassword(auth, email, senha);
      const snap = await getDoc(doc(db, "usuarios", cred.user.uid));
      const perfil = snap.exists() ? snap.data()?.perfil : null;

      onSuccess?.();

      if (perfil === "admin") {
        router.push("/admin");
      } else {
        router.push("/painel");
      }
    } catch {
      setErro("E-mail ou senha inválidos.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form
      onSubmit={handleLogin}
      className="w-full max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-slate-100"
    >
      <h2 className="text-xl font-semibold text-white">Entrar na conta</h2>

      <div>
        <label className="block text-xs text-slate-400 mb-1">E-mail</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
        />
      </div>

      <div>
        <label className="block text-xs text-slate-400 mb-1">Senha</label>
        <input
          type="password"
          required
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="••••••••"
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
        />
      </div>

      {erro && <p className="text-xs text-rose-400">{erro}</p>}

      <button
        type="submit"
        disabled={enviando}
        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors"
      >
        {enviando ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Entrando...
          </>
        ) : (
          <>
            <LogIn className="w-4 h-4" />
            Entrar
          </>
        )}
      </button>
    </form>
  );
}