'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/firebase';
import ItemMusica from '@/components/ItemMusica';

function ConteudoMusicas() {
  const searchParams = useSearchParams();
  const estiloSelecionado = searchParams.get('estilos');

  const [musicas, setMusicas] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
  async function buscarMusicas() {
    try {
      const q = query(
        collection(db, "musicas"),
        where("status", "==", "aprovada")
      );
      const querySnapshot = await getDocs(q);
      const lista = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMusicas(lista);
    } catch (error) {
      console.error("Erro ao buscar músicas do Firebase:", error);
    } finally {
      setCarregando(false);
    }
  }

  buscarMusicas();
}, []);

  // Filtra as músicas de acordo com o estilo que veio na URL
  const musicasFiltradas = musicas.filter(musica => {
    if (!estiloSelecionado || estiloSelecionado === 'Todos') return true;
    if (!Array.isArray(musica.estilos)) return false;
    return musica.estilos.includes(estiloSelecionado);
  });

  if (carregando) {
    return (
      <div className="w-full min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Carregando acervo...
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto bg-slate-950 rounded-xl p-4 border border-slate-600">
        
        {/* Título e Contador */}
        <div className="flex items-center justify-between mb-4 px-3">
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">
            {estiloSelecionado && estiloSelecionado !== 'Todos' 
              ? `Acervo: ${estiloSelecionado}` 
              : 'Acervo Completo'}
          </h2>
          <span className="text-sm text-slate-400">
            {musicasFiltradas.length} {musicasFiltradas.length === 1 ? 'música' : 'músicas'}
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
          {musicasFiltradas.length === 0 ? (
            <p className="text-slate-400 p-4 text-center">Nenhuma música encontrada para este estilo.</p>
          ) : (
            musicasFiltradas.map(musica => (
              <ItemMusica key={musica.id} {...musica} />
            ))
          )}
        </div>

      </div>
    </div>
  );
}

export default function MusicasPage() {
  return (
    <Suspense fallback={<div className="w-full min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">Carregando...</div>}>
      <ConteudoMusicas />
    </Suspense>
  );
}