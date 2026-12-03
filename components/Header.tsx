'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Music, Menu, X } from 'lucide-react';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-6 py-4 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          {/* <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-slate-950 transition-all shadow-md shadow-amber-500/10">
            <Music className="w-5 h-5" />
          </div> */}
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
          {/* <Link href="/acervo" className="hover:text-amber-400 transition-colors">
            Acervo
          </Link> */}
        </nav>

             

        {/* Botão de Cadastro */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/#cadastro"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-base transition-all shadow-lg shadow-amber-500/10"
          >
            Fazer Cadastro
          </Link>
        </div>

        {/* Botão de Envio */}
             <div className="hidden md:flex items-center gap-4">
        <Link
  href="/submeter"
  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-base transition-all shadow-lg shadow-amber-500/10"
>
  Submeter
</Link>
</div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden p-2 text-slate-300 hover:text-white"
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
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
  );
}