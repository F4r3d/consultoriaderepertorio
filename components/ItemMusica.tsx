'use client';

import React, { useState, useRef } from 'react';
import ModalLetra from './ModalLetra';
import { Play, Pause, Square, FileText, Share2 } from 'lucide-react';

const formatarTempo = (tempoEmSegundos: number) => {
  const minutos = Math.floor(tempoEmSegundos / 60);
  const segundos = Math.floor(tempoEmSegundos % 60);
  const segundosFormatados = segundos < 10 ? `0${segundos}` : segundos;
  return `${minutos}:${segundosFormatados}`;
};

export default function ItemMusica({ id, titulo, autores, mp3, letra, estilos, tema }: any) {
  const [isPlaying, setIsPlaying] = useState(false);  
  const [showLyrics, setShowLyrics] = useState(false);
  const [letraConteudo, setLetraConteudo] = useState('Carregando letra...');

  // Exibição direta conforme cadastrado no Firebase
  const exibicaoAutores = autores.join(', ');
  const exibicaoEstilos = estilos.join(', ');

  // Barra de progresso e Áudio
  const [tempoAtual, setTempoAtual] = useState(0);
  const [duracao, setDuracao] = useState(0);
  const progressBarRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setTempoAtual(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuracao(audioRef.current.duration);
    }
  };

  const handleProgressoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const novoTempo = parseFloat(e.target.value); 
    if (audioRef.current) {
      audioRef.current.currentTime = novoTempo;
    }
    setTempoAtual(novoTempo); 
  };

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!mp3) {
      alert("Nenhum arquivo de áudio disponível para esta música.");
      return;
    }

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying); 
  };
  
  const handleStop = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
  };

  const handleToggleLyrics = () => {
    if (!showLyrics) {
      carregarLetra();
    }
    setShowLyrics(!showLyrics);
  };

  const carregarLetra = () => {
    if (!letra) {
      setLetraConteudo('Erro: URL da letra não encontrada.');
      return;
    }

    fetch(letra)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Falha ao carregar o arquivo: ${response.status}`);
        }
        return response.text();
      })
      .then(texto => {
        setLetraConteudo(texto);
      })
      .catch(error => {
        console.error("Erro ao carregar a letra:", error);
        setLetraConteudo('Falha ao carregar a letra.');
      });
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/musica/${id}`;
    const shareData = {
      title: titulo,
      text: `Ouça "${titulo}"${exibicaoAutores ? ` - ${exibicaoAutores}` : ""}   `,
      url,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(url);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      try {
        await navigator.clipboard.writeText(url);
      } catch {
        // navegador bloqueou a área de transferência
      }
    }
  };

  return (
    <div className="bg-slate-950 border-b border-slate-800 hover:bg-slate-900/50 transition-colors px-3 py-3">
      <div className="flex flex-col gap-2 md:grid md:grid-cols-[80px_250px_minmax(100px,180px)_140px_1fr] md:items-center md:gap-3 md:py-0">

        {/* 1. Estilo */}
        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 ring-1 ring-amber-400/30 px-2.5 py-0.5 rounded-full text-center truncate self-start md:self-auto">
          {exibicaoEstilos}
        </span>

        {/* 2. Título */}
        <span className="text-slate-100 text-sm font-medium truncate">
          {titulo}
        </span>

        {/* 3. Autor */}
        <span className="text-slate-300 text-xs truncate">
          {exibicaoAutores}
        </span>

{/* PLAYER (Áudio/Letra e Barra embaixo confinada) */}
        <div className="w-full">
          <div className="flex items-center gap-1.5">
            <button
              onClick={togglePlayPause}
              className="w-8 h-8 shrink-0 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>

            <button
              onClick={handleStop}
              className="w-7 h-7 shrink-0 rounded-full text-slate-500 hover:text-amber-400 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Square className="w-4 h-4" />
            </button>

            <button
              onClick={handleToggleLyrics}
              className="w-7 h-7 shrink-0 rounded-full text-slate-500 hover:text-amber-400 flex items-center justify-center transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
            </button>

             <button
              onClick={handleShare}
              className="w-7 h-7 shrink-0 rounded-full text-slate-500 hover:text-amber-400 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* Barra de progresso charmosa e confinada na coluna */}
          {isPlaying && (
            <div className="flex items-center gap-1.5 mt-2 max-w-[130px]">
              <span className="text-[9px] text-slate-500 tabular-nums shrink-0">
                {formatarTempo(tempoAtual)}
              </span>
              <input
                type="range"
                min="0"
                max={duracao || 0}
                value={tempoAtual}
                ref={progressBarRef}
                onChange={handleProgressoChange}
                className="w-full h-1 accent-amber-500 cursor-pointer"
              />
              <span className="text-[9px] text-slate-500 tabular-nums shrink-0">
                {duracao > 0 ? formatarTempo(duracao) : '0:00'}
              </span>
            </div>
          )}
        </div>

        {/* 5. TEMA - Fica por último na linha */}
        <span className="text-slate-300 text-xs truncate">
          {tema || 'N/A'}
        </span>

      </div>

      {mp3 && (
        <audio
          ref={audioRef}
          src={mp3}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleStop}
        />
      )}

      {showLyrics && (
        <ModalLetra
          titulo={titulo}
          conteudo={letraConteudo}
          onClose={handleToggleLyrics}
        />
      )}
    </div>
  );
}