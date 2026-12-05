"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from '@/firebase';
import FormLogin from "@/components/FormLogin";
import { ArrowLeft, Loader2, LogOut } from "lucide-react";

export default function PainelPage() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [carregando, setCarregando] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUsuario(user);
      setCarregando(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSair = async () => {
    await signOut(auth);
  };

  // 1. Enquanto o Firebase verifica se há sessão salva
  if (carregando) {
    return (
      <main className="bg-slate-950 text-slate-400 flex items-center justify-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
        <span className="text-sm">Verificando acesso...</span>
      </main>
    );
  }

  // 2. Se NÃO estiver logado: mostra o FormLogin
  if (!usuario) {
   return (
      <main className="bg-slate-950 text-slate-100 px-4 pt-12 pb-8">
        <div className="w-full max-w-md mx-auto mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para o início
          </Link>
        </div>

        <FormLogin />
      </main>
    );
  }

  // 3. Se ESTIVER logado: mostra o ambiente do painel
  return (
    <main className="bg-slate-950 text-slate-100 px-6 py-10">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center justify-between border-b border-slate-800 pb-6 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Painel do Compositor</h1>
            <p className="text-xs text-slate-400 mt-1">{usuario.email}</p>
          </div>

          <Link
        href="/submeter"
        className="hidden md:inline-flex bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-base transition-all shadow-lg shadow-amber-500/10"
      >
        Submeter
      </Link>

          <button
            onClick={handleSair}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sm text-slate-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </header>

        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 text-slate-300 text-sm">
          Área autenticada pronta! Aqui vamos adicionar suas trilhas, planos e curadoria.
        </div>
      </div>
    </main>
  );
}