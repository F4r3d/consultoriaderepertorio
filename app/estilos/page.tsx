'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

const ESTILOS_DISPONIVEIS = [
  'Rock',
  'MPB',
  'Pop',
  'Samba',
  'Bossa Nova',
  'Infantil',
  'Rap',
  'Reggae',
  'Forró',
  'Brega',
  'Sertanejo',
  'Romântica',
  'Todos',
  'Favoritos',
  'Outros'
];

export default function SelecionarEstiloPage() {
  const router = useRouter();

  const handleSelect = (estilo: string) => {
    // Redireciona para a página do player passando o estilo via query param
    router.push(`/musicas?estilos=${encodeURIComponent(estilo)}`);
  };

  return (
    <div className="w-full bg-slate-950 text-white flex flex-col items-center justify-start pt-16 p-6 overflow-hidden min-h-[calc(100vh-80px)]">
      <h1 className="text-3xl font-black mb-2 text-center">Escolha o Estilo Musical</h1>
      <p className="text-slate-400 mb-8 text-center">Selecione um gênero para navegar pelo acervo</p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-2xl">
        {ESTILOS_DISPONIVEIS.map((estilo) => (
          <button
            key={estilo}
            onClick={() => handleSelect(estilo)}
            translate="no"
            className="notranslate p-6 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500 hover:bg-slate-800 transition-all font-bold text-lg shadow-lg text-amber-400 cursor-pointer text-center"
          >
            {estilo}
          </button>
        ))}
      </div>
    </div>
  );
}