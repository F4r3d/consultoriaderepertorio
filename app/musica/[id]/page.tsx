'use client';
import { useState, useRef, use, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase';

type Musica = {
  id: string
  titulo: string
  autores: string[]
  tema: string
  mp3: string
}

export default function PaginaMusica({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params);

  const [musica, setMusica] = useState<Musica | null>(null)
  const [carregando, setCarregando] = useState(true);

  const [tocando, setTocando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [tempoAtual, setTempoAtual] = useState('0:00');
  const [duracao, setDuracao] = useState('0:00');

  const audioRef = useRef<HTMLAudioElement>(null)
  const audioUrl = musica?.mp3 || undefined;
  // const audioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

  useEffect(() => {
    async function buscarMusica() {
      if (!id) return;

      try {
        // Aponta para a coleção 'musicas' e pega o documento com esse 'id'
        const docRef = doc(db, 'musicas', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setMusica({ id: docSnap.id, ...docSnap.data() } as Musica);
        } else {
          console.log('Música não encontrada!');
        }
      } catch (erro) {
        console.error('Erro ao buscar música:', erro);
      } finally {
        setCarregando(false);
      }
    }

    buscarMusica();
  }, [id]);

  const alternarPlay = () => {
    if (!audioRef.current) return;
    if (tocando) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setTocando(!tocando);
  };

  const aoAtualizarTempo = () => {
    if (!audioRef.current) return;
    const atual = audioRef.current.currentTime;
    const total = audioRef.current.duration || 1;

    setProgresso((atual / total) * 100);

    const minAtual = Math.floor(atual / 60);
    const segAtual = Math.floor(atual % 60).toString().padStart(2, '0');
    setTempoAtual(`${minAtual}:${segAtual}`);

    if (audioRef.current.duration) {
      const minTotal = Math.floor(total / 60);
      const segTotal = Math.floor(total % 60).toString().padStart(2, '0');
      setDuracao(`${minTotal}:${segTotal}`);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden select-none">
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={aoAtualizarTempo}
        onEnded={() => setTocando(false)}
      />

      {/* Cartão Centralizado */}
      <div className="relative z-10 w-full max-w-sm sm:max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center shadow-2xl">

        {/* Tag / Identificador */}
        <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 mb-6">
          Composição Exclusiva #{id}
        </span>

        {/* CONTAINER DO BOTÃO DE PLAY COM PULSO ESTILO SHAZAM */}
        <div className="relative flex items-center justify-center my-6">

          {/* Ondas pulsantes que se expandem APENAS quando está tocando */}
          {tocando && (
            <>
              <div className="absolute w-36 h-36 rounded-full bg-amber-500/20 animate-ping pointer-events-none" />
              <div className="absolute w-48 h-48 rounded-full border border-amber-500/30 animate-pulse pointer-events-none" />
            </>
          )}

          {/* Anel de Progresso SVG e Botão Central */}
          <div
            onClick={alternarPlay}
            className="relative z-10 w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center bg-slate-950 border border-slate-800/80 p-2 shadow-2xl cursor-pointer group transition-transform active:scale-95"
          >
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="46"
                className="stroke-slate-800"
                strokeWidth="3"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="46"
                className="stroke-amber-500 transition-all duration-200"
                strokeWidth="3.5"
                strokeDasharray="289"
                strokeDashoffset={289 - (289 * progresso) / 100}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            {/* Núcleo do Botão */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 bg-amber-500 group-hover:bg-amber-400 text-slate-950 rounded-full flex items-center justify-center shadow-lg transition-colors">
              {tocando ? (
                <svg className="w-10 h-10 fill-current" viewBox="0 0 24 24">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              ) : (
                <svg className="w-10 h-10 fill-current translate-x-0.5" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* BARRAS DE ONDA SONORA ANIMADA */}
        <div className="flex items-center justify-center gap-1.5 h-8 my-2">
          {[40, 75, 30, 90, 60, 100, 50, 80, 35, 70, 45].map((altura, index) => (
            <span
              key={index}
              style={{ height: tocando ? `${altura}%` : '15%' }}
              className={`w-1 bg-amber-500/80 rounded-full transition-all duration-300 ${tocando ? 'animate-pulse' : 'opacity-40'
                }`}
            />
          ))}
        </div>

        {/* Indicador de Tempo */}
        <div className="flex justify-between w-full text-xs font-mono text-slate-400 mt-2 px-2">
          <span>{tempoAtual}</span>
          <span>{duracao}</span>
        </div>

        {/* Título e Autor */}
        <h1 className="text-2xl font-bold text-slate-100 mt-4 tracking-tight">
          {musica?.titulo || "Carregando..."}
        </h1>
        <p className="text-sm text-slate-400 mt-1 font-medium">
          Composição: <span className="text-slate-200">
            {musica?.autores ? musica.autores.join(', ') : "Nome do Autor"}
          </span>
        </p>

        {/* Informações da Guia */}
        <div className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 mt-6 text-left">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Tema
          </p>
          <p className="text-xs text-slate-300 leading-relaxed italic">
            {musica?.tema || "Carregando tema..."}
          </p>
        </div>

        {/* Botão de Contato para WhatsApp (Estilo Âmbar Elegante) */}
        <a
          href={`https://wa.me/5511998067848?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre a composição: ${musica?.titulo || ''}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full mt-6 bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-amber-950/30 transition-all flex items-center justify-center gap-2.5 text-sm"
        >
          {/* Ícone SVG do WhatsApp na cor do texto (escuro) */}
          <svg
            className="w-5 h-5 fill-current"
            viewBox="0 0 24 24"
          >
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
          </svg>

          <span>Contato Comercial</span>
        </a>

      </div>

      {/* Botão para retornar ao catálogo */}
      <button className="relative z-10 mt-6 text-xs text-slate-400 hover:text-amber-400 transition-colors underline-offset-4 hover:underline">
        ← Voltar para o catálogo completo
      </button>
    </main>
  );
}