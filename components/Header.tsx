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
<header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
  {/* Linha principal */}
  <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:h-20">
    {/* Logo */}
    <Link
      href="/"
      onClick={() => setIsMenuOpen(false)}
      className="group mr-auto flex min-w-0 items-center gap-2.5 lg:mr-0"
    >
      <img
        src="/logo.svg"
        alt=""
        className="h-9 w-auto shrink-0 opacity-90 transition-opacity group-hover:opacity-100 sm:h-10"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-sm font-black uppercase leading-[1.05] tracking-tight text-white sm:text-base sm:leading-tight">
          <span className="block sm:inline">Consultoria de </span>
          <span className="block sm:inline">Repertório</span>
        </span>
        <span className="text-[10px] font-semibold uppercase leading-none tracking-wider text-amber-400 sm:text-xs sm:tracking-widest">
          Edição Ativa
        </span>
      </div>
    </Link>

    {/* Navegação desktop: só links de navegação */}
    <nav
      aria-label="Principal"
      className="hidden flex-1 items-center justify-center gap-8 text-base font-medium text-slate-300 lg:flex"
    >
      <Link href="/#proposta" className="transition-colors hover:text-amber-400">
        Sobre
      </Link>
      <Link href="/#como-funciona" className="transition-colors hover:text-amber-400">
        Como Funciona
      </Link>
      <Link href="/estilos" className="transition-colors hover:text-amber-400">
        Músicas
      </Link>
      <Link href="/pricing" className="transition-colors hover:text-amber-400">
        Planos e Preços
      </Link>
    </nav>

    {/* Zona de conta desktop: separada da navegação por um divisor */}
    <div className="hidden items-center gap-3 border-l border-slate-800 pl-6 lg:flex">
      {user ? (
        <>
          <Link
            href="/submeter"
            className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/10 transition-colors hover:bg-amber-400"
          >
            Submeter música
          </Link>
          <button
            type="button"
            onClick={handleCliqueUsuario}
            title={`Ir para o painel (${user.email})`}
            aria-label="Ir para o painel"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-amber-500/20 text-amber-400 ring-2 ring-amber-500/60 transition-colors hover:bg-amber-500/30"
          >
            <CircleUser className="h-6 w-6" />
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={handleCliqueUsuario}
            className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
          >
            Entrar
          </button>
          <Link
            href="/cadastro"
            className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/10 transition-colors hover:bg-amber-400"
          >
            Fazer cadastro
          </Link>
        </>
      )}
    </div>

    {/* Botão do menu (mobile/tablet) */}
    <button
      type="button"
      onClick={() => setIsMenuOpen(!isMenuOpen)}
      aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
      aria-expanded={isMenuOpen}
      aria-controls="menu-mobile"
      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-slate-800 hover:text-white lg:hidden"
    >
      {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
    </button>
  </div>

  {/* Faixa de conta (mobile/tablet): sempre visível, alinhada à direita */}
  <div className="border-t border-slate-800/60 bg-slate-900/50 lg:hidden">
    <div className="mx-auto flex h-12 w-full max-w-7xl items-center justify-end gap-2 px-4 sm:px-6">
      {user ? (
        <>
          <Link
            href="/submeter"
            onClick={() => setIsMenuOpen(false)}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400"
          >
            Submeter música
          </Link>
          <button
            type="button"
            onClick={handleCliqueUsuario}
            title={`Ir para o painel (${user.email})`}
            aria-label="Ir para o painel"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-amber-500/20 text-amber-400 ring-2 ring-amber-500/60 transition-colors hover:bg-amber-500/30"
          >
            <CircleUser className="h-5 w-5" />
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              setIsMenuOpen(false);
              handleCliqueUsuario();
            }}
            className="cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
          >
            Entrar
          </button>
          <Link
            href="/cadastro"
            onClick={() => setIsMenuOpen(false)}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400"
          >
            Fazer cadastro
          </Link>
        </>
      )}
    </div>
  </div>

  {/* Menu mobile: só navegação, painel sobreposto (não empurra a página) */}
  {isMenuOpen && (
    <nav
      id="menu-mobile"
      aria-label="Principal"
      className="absolute inset-x-0 top-full flex max-h-[calc(100dvh-7rem)] flex-col overflow-y-auto border-b border-slate-800 bg-slate-950 px-4 py-2 shadow-2xl shadow-black/50 lg:hidden"
    >
      <Link
        href="/#proposta"
        onClick={() => setIsMenuOpen(false)}
        className="rounded-lg px-3 py-3.5 text-base font-medium text-slate-200 transition-colors hover:bg-slate-900 hover:text-amber-400"
      >
        Sobre
      </Link>
      <Link
        href="/#como-funciona"
        onClick={() => setIsMenuOpen(false)}
        className="rounded-lg px-3 py-3.5 text-base font-medium text-slate-200 transition-colors hover:bg-slate-900 hover:text-amber-400"
      >
        Como Funciona
      </Link>
      <Link
        href="/estilos"
        onClick={() => setIsMenuOpen(false)}
        className="rounded-lg px-3 py-3.5 text-base font-medium text-slate-200 transition-colors hover:bg-slate-900 hover:text-amber-400"
      >
        Músicas
      </Link>
      <Link
        href="/pricing"
        onClick={() => setIsMenuOpen(false)}
        className="rounded-lg px-3 py-3.5 text-base font-medium text-slate-200 transition-colors hover:bg-slate-900 hover:text-amber-400"
      >
        Planos e Preços
      </Link>
    </nav>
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