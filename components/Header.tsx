'use client';

import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/firebase";
import FormLogin from "@/components/FormLogin";
import { Music, Menu, X, CircleUser } from 'lucide-react';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [rotaPainel, setRotaPainel] = useState<string>("/painel");
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (usuarioAtual) => {
      setUser(usuarioAtual);

      if (usuarioAtual) {
        const snap = await getDoc(doc(db, "usuarios", usuarioAtual.uid));
        const perfil = snap.exists() ? snap.data()?.perfil : null;
        setRotaPainel(perfil === "admin" ? "/admin" : "/painel");
      } else {
        setRotaPainel("/painel");
      }
    });

    return () => unsub();
  }, []);

  const handleCliqueUsuario = () => {
    if (user) {
      router.push(rotaPainel);
    } else {
      setIsLoginOpen(true);
    }
  };

  return (
    <>
<header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-6 py-4 transition-all">
  <div className="w-full flex items-center justify-between gap-6">
    {/* Logo totalmente à esquerda */}
    <Link href="/" className="flex items-center gap-2.5 group mr-auto">
      <img
        src="/logo.svg"
        alt="Consultoria de Repertório"
        className="h-10 w-auto opacity-90 group-hover:opacity-100 transition-opacity"
      />
      <div className="flex flex-col gap-1">
        <span className="text-base font-black tracking-tight text-white leading-none">
          CONSULTORIA DE REPERTÓRIO
        </span>
        <span className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
          Edição Ativa
        </span>
      </div>
    </Link>

    {/* Links do Menu */}
    <nav className="hidden md:flex items-center gap-8 text-lg font-medium text-slate-300">
      <Link href="/#proposta" className="hover:text-amber-400 transition-colors">
        Sobre
      </Link>
      <Link href="/#como-funciona" className="hover:text-amber-400 transition-colors">
        Como Funciona
      </Link>
      <Link href="/estilos" className="hover:text-amber-400 transition-colors">
        Músicas
      </Link>
      <Link href="/pricing" className="hover:text-amber-400 transition-colors">
        Planos e Preços
      </Link>
    </nav>

    {/* Ações à direita */}
    <div className="flex items-center gap-3">
      {!user && (
  <Link
    href="/cadastro"
    className="hidden md:inline-flex bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-base transition-all shadow-lg shadow-amber-500/10"
  >
    Fazer Cadastro
  </Link>
)}

      <button
          type="button"
          onClick={handleCliqueUsuario}
          title={user ? `Ir para o painel (${user.email})` : "Entrar na conta"}
          aria-label={user ? "Ir para o painel" : "Acessar conta"}
          className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors cursor-pointer ${
            user
              ? "bg-amber-500/20 text-amber-400 ring-2 ring-amber-500/60 hover:bg-amber-500/30"
              : "bg-zinc-200 text-zinc-700 hover:bg-zinc-300"
          }`}
        >
          <CircleUser className="h-8 w-8" />
        </button>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="md:hidden p-2 text-slate-300 hover:text-white"
      >
        {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
    </div>
  </div>

      {/* Menu Mobile */}
      {isMenuOpen && (
        <div className="md:hidden pt-4 pb-2 border-t border-slate-800/80 mt-3 space-y-3 flex flex-col text-sm text-slate-300">
          <Link href="/#proposta" onClick={() => setIsMenuOpen(false)} className="px-2 py-1 hover:text-amber-400">
            Sobre
          </Link>
          <Link href="/#como-funciona" onClick={() => setIsMenuOpen(false)} className="px-2 py-1 hover:text-amber-400">
            Como Funciona
          </Link>
          <Link href="/estilos" onClick={() => setIsMenuOpen(false)} className="px-2 py-1 hover:text-amber-400">
            Músicas
          </Link>
          <Link href="/#cadastro" onClick={() => setIsMenuOpen(false)} className="bg-amber-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-center text-sm mt-2">
            Fazer Cadastro
          </Link>
          <Link href="/submeter" onClick={() => setIsMenuOpen(false)} className="bg-amber-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-center text-sm mt-2">
            Submeter
          </Link>
        </div>
      )}
    </header>

   {/* Modal só pode abrir se não houver usuário logado */}
      {!user && isLoginOpen && (
  <div
    onClick={() => setIsLoginOpen(false)}
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative w-full max-w-md"
    >
      <button
        type="button"
        aria-label="Fechar login"
        onClick={() => setIsLoginOpen(false)}
        className="absolute right-4 top-4 text-slate-400 hover:text-white transition-colors"
      >
        <X className="h-5 w-5" />
      </button>

      <FormLogin onSuccess={() => setIsLoginOpen(false)} />
    </div>
  </div>
)}
</>
  );
}