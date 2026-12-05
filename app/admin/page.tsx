"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "@/firebase";
import { ShieldCheck, Users, Music, LogOut, Loader2 } from "lucide-react";
import ItemMusica from "@/components/ItemMusica";

export default function AdminPage() {
  const router = useRouter();
  const [autorizado, setAutorizado] = useState(false);
  const [emailAdmin, setEmailAdmin] = useState<string | null>(null);

  const [pendentes, setPendentes] = useState<any[]>([]);
  const [carregandoAuth, setCarregandoAuth] = useState(true);
  const [carregandoPendentes, setCarregandoPendentes] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/");
        return;
      }

      try {
        const snap = await getDoc(doc(db, "usuarios", user.uid));
        if (snap.exists() && snap.data()?.perfil === "admin") {
          setEmailAdmin(user.email);
          setAutorizado(true);
        } else {
          router.replace("/painel");
        }
      } catch {
        router.replace("/");
      } finally {
        setCarregandoAuth(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (!autorizado) return;

    async function buscarPendentes() {
      setCarregandoPendentes(true);
      try {
        const q = query(
          collection(db, "musicas"),
          where("status", "==", "pendente")
        );
        const querySnapshot = await getDocs(q);
        const lista = querySnapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }));
        setPendentes(lista);
      } catch (error) {
        console.error("Erro ao buscar trilhas pendentes:", error);
      } finally {
        setCarregandoPendentes(false);
      }
    }

    buscarPendentes();
  }, [autorizado]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  if (carregandoAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300">
        <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
      </div>
    );
  }

  if (!autorizado) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Barra superior do Painel Admin */}
      <header className="border-b border-slate-800 bg-slate-900/70 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <div>
              <h1 className="text-base font-bold text-white leading-none">
                Painel Administrativo
              </h1>
              <span className="text-xs text-slate-400">{emailAdmin}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Cards de Visão Geral */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Pendentes de Análise
              </p>
              <p className="text-2xl font-bold text-white mt-1">
                {carregandoPendentes ? "..." : pendentes.length}
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Music className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Usuários Cadastrados
              </p>
              <p className="text-2xl font-bold text-white mt-1">--</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </section>

        {/* Área de Trabalho */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-2">
            Submissões Recentes
          </h2>
          <p className="text-sm text-slate-400 mb-4">
            Área reservada para listar, ouvir e avaliar as músicas enviadas pelos compositores.
          </p>

          <div className="max-w-7xl mx-auto bg-slate-950 rounded-xl p-4 border border-slate-600">
            {/* Título e Contador */}
            <div className="flex items-center justify-between mb-4 px-3">
              <h3 className="text-lg font-bold text-slate-100 tracking-tight">
                Trilhas Pendentes de Aprovação
              </h3>
              <span className="text-sm text-amber-400 font-medium">
                {pendentes.length} {pendentes.length === 1 ? "pendente" : "pendentes"}
              </span>
            </div>

            {/* Cabeçalho da Tabela */}
            <div className="hidden md:grid grid-cols-[80px_250px_minmax(100px,180px)_140px_1fr] items-center gap-3 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-700/60 mb-2">
              <div className="text-center">Estilo</div>
              <div>Título</div>
              <div>Autor</div>
              <div>Áudio/Letra</div>
              <div>Tema</div>
            </div>

            {/* Lista */}
            <div className="flex flex-col">
              {carregandoPendentes ? (
                <p className="text-slate-400 p-4 text-center">
                  Carregando fila de análise...
                </p>
              ) : pendentes.length === 0 ? (
                <p className="text-slate-400 p-4 text-center">
                  Nenhuma trilha pendente no momento.
                </p>
              ) : (
                pendentes.map((musica) => (
                  <ItemMusica key={musica.id} {...musica} />
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}