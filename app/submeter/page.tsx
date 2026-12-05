'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from "next/navigation";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import {
  Music,
  UserPen,
  Loader2,
  Tag,
  FileText,
  UploadCloud,
  CheckCircle,
  AlertCircle,
  Copy,
  FileAudio,
  Type,
  X
} from 'lucide-react';

interface NovaMusicaPayload {
  titulo: string;
  autores: string[];
  estilos: string[];
  tema: string;
  mp3: string;
  letra: string;
}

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
  'Outro'
];

export default function Submeter() {
  const [titulo, setTitulo] = useState('');
  const [autores, setAutores] = useState('');
  const [estilos, setEstilos] = useState<string[]>([]);
  const [tema, setTema] = useState('');
  const [arquivoMp3, setArquivoMp3] = useState<File | null>(null);
  const [letraTexto, setLetraTexto] = useState('');

  const [carregando, setCarregando] = useState(false);
  const [statusProgresso, setStatusProgresso] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [jsonResultado, setJsonResultado] = useState<NovaMusicaPayload | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [aceiteSubmissao, setAceiteSubmissao] = useState<boolean>(false);
  const [modalSubmissaoAberto, setModalSubmissaoAberto] = useState<boolean>(false);

  const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
  const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (usuarioAtual) => {
      if (!usuarioAtual) {
        router.replace("/");
      } else {
        setUser(usuarioAtual);
      }
      setCarregando(false);
    });

    return () => unsub();
  }, [router]);

  if (carregando) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300">
        <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
      </div>
    );
  }

  if (!user) return null;

  const handleEstiloChange = (estilo: string) => {
    if (estilos.includes(estilo)) {
      setEstilos(estilos.filter((e) => e !== estilo));
    } else {
      if (estilos.length >= 2) return;
      setEstilos([...estilos, estilo]);
    }
  };

  const gerarNomeArquivo = (str: string) => {
    return str
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-');
  };

  const copiarJson = async () => {
    if (!jsonResultado) return;
    await navigator.clipboard.writeText(JSON.stringify(jsonResultado, null, 2));
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const handleSalvar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setJsonResultado(null);

    if (!aceiteSubmissao) {
      setErro("Você precisa ler e aceitar o Termo de Ciência, Autoria e Anuência para submeter a obra.");
      return;
    }

    if (!titulo.trim() || !letraTexto.trim()) {
      setErro('Os campos Título e Letra/Poema são obrigatórios.');
      return;
    }

    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      setErro('Variáveis NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ou NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET não configuradas.');
      return;
    }

    setCarregando(true);

    try {
      let mp3UrlFinal = '';

      if (arquivoMp3) {
        setStatusProgresso('Enviando arquivo MP3...');
        const formDataMp3 = new FormData();
        formDataMp3.append('file', arquivoMp3);
        formDataMp3.append('upload_preset', UPLOAD_PRESET);

        const resMp3 = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`, {
          method: 'POST',
          body: formDataMp3,
        });

        const dataMp3 = await resMp3.json();

        if (!dataMp3.secure_url) {
          throw new Error(dataMp3.error?.message || 'Falha ao subir o arquivo MP3.');
        }

        mp3UrlFinal = dataMp3.secure_url;
      }

      setStatusProgresso('Gerando arquivo .txt da letra...');
      const nomeLimpo = gerarNomeArquivo(titulo) || 'letra';
      const blob = new Blob([letraTexto], { type: 'text/plain;charset=utf-8' });
      const arquivoTxt = new File([blob], `${nomeLimpo}.txt`, { type: 'text/plain;charset=utf-8' });

      const formDataTxt = new FormData();
      formDataTxt.append('file', arquivoTxt);
      formDataTxt.append('upload_preset', UPLOAD_PRESET);

      const resTxt = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/upload`, {
        method: 'POST',
        body: formDataTxt,
      });

      const dataTxt = await resTxt.json();

      if (!dataTxt.secure_url) {
        throw new Error(dataTxt.error?.message || 'Falha ao subir arquivo de texto para o Cloudinary.');
      }

      const dadosMusica: NovaMusicaPayload = {
        titulo: titulo.trim(),
        autores: autores.split(',').map((a) => a.trim()).filter(Boolean),
        estilos,
        tema: tema.trim(),
        mp3: mp3UrlFinal,
        letra: dataTxt.secure_url,
      };

      await addDoc(collection(db, 'musicas'), {
        ...dadosMusica,
        criadoEm: serverTimestamp(),
        aceiteSubmissao: true,
        uid: user.uid,
        autorEmail: user.email,
        status: "pendente",
        dataAceiteSubmissao: serverTimestamp(),
        versaoTermoSubmissao: "1.0",
      });

      setJsonResultado(dadosMusica);
      setSucesso('Música e mídias salvas no banco de dados com sucesso!');
      setTitulo('');
      setAutores('');
      setEstilos([]);
      setTema('');
      setArquivoMp3(null);
      setLetraTexto('');
    } catch (err: unknown) {
      console.error(err);
      const mensagem = err instanceof Error ? err.message : 'Ocorreu um erro ao salvar a música.';
      setErro(mensagem);
    } finally {
      setCarregando(false);
      setStatusProgresso('');
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-xl border border-slate-800 my-8">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
        <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
          <Music className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Cadastrar Nova Obra</h2>
        </div>
      </div>

      <form onSubmit={handleSalvar} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-1.5">
              <Type className="w-4 h-4 text-amber-400" /> Título *
            </label>
            <input
              type="text"
              placeholder="ex: Abstinência"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-1.5">
              <UserPen className="w-4 h-4 text-amber-400" /> Autor(es)
            </label>
            <input
              type="text"
              placeholder="Separe por vírgula (ex: Fulano, Ciclano)"
              value={autores}
              onChange={(e) => setAutores(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
            <Tag className="w-4 h-4 text-amber-400" /> Estilo(s) (máximo 2)
          </label>
          <div className="flex flex-wrap gap-2 bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
            {ESTILOS_DISPONIVEIS.map((estilo) => {
              const selecionado = estilos.includes(estilo);
              return (
                <button
                  type="button"
                  key={estilo}
                  onClick={() => handleEstiloChange(estilo)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                    selecionado
                      ? 'bg-amber-500 border-amber-400 text-slate-950 font-semibold shadow-sm shadow-amber-500/20'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {estilo}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-1.5">
            <FileText className="w-4 h-4 text-amber-400" /> Tema
          </label>
          <input
            type="text"
            placeholder="ex: Reflexão sobre o tempo, Saudade urbana..."
            value={tema}
            onChange={(e) => setTema(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-1.5">
            <FileAudio className="w-4 h-4 text-amber-400" /> Arquivo de Áudio (MP3)
          </label>
          <div className="flex items-center gap-3">
            <input
              type="file"
              accept="audio/mp3,audio/*"
              onChange={(e) => setArquivoMp3(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-amber-400 hover:file:bg-slate-700 border border-slate-700 rounded-lg bg-slate-800/50 cursor-pointer"
            />
          </div>
          {arquivoMp3 && (
            <p className="text-xs text-amber-400/80 mt-1">
              Arquivo selecionado: {arquivoMp3.name} ({(arquivoMp3.size / (1024 * 1024)).toFixed(2)} MB)
            </p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-1.5">
            <FileText className="w-4 h-4 text-amber-400" /> Letra *
          </label>
          <textarea
            rows={8}
            placeholder="Cole aqui a letra completa..."
            value={letraTexto}
            onChange={(e) => setLetraTexto(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-100 placeholder-slate-500 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all resize-y"
          />
        </div>

        {/* Aceite do Termo de Submissão de Obra */}
<div className="flex items-start gap-3 pt-2">
  <input
    id="aceiteSubmissao"
    type="checkbox"
    checked={aceiteSubmissao}
    onChange={(e) => setAceiteSubmissao(e.target.checked)}
    required
    className="mt-1 h-4 w-4 rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-500 cursor-pointer"
  />
  <label htmlFor="aceiteSubmissao" className="text-xs text-slate-400 leading-relaxed">
    Declaro que li e estou de acordo com o{" "}
    <button
      type="button"
      onClick={() => setModalSubmissaoAberto(true)}
      className="text-amber-400 hover:text-amber-300 underline font-semibold cursor-pointer"
    >
      Termo de Ciência, Autoria e Anuência para Submissão de Obra
    </button>
    .
  </label>
</div>

        <button
          type="submit"
          disabled={carregando}
          className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-amber-500/20"
        >
          {carregando ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>{statusProgresso || 'Processando...'}</span>
            </div>
          ) : (
            <>
              <UploadCloud className="w-5 h-5" /> Enviar para Análise
            </>
          )}
        </button>
      </form>

      {sucesso && (
        <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center gap-2 text-emerald-400 text-sm">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{sucesso}</span>
        </div>
      )}

      {erro && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{erro}</span>
        </div>
      )}

      {jsonResultado && (
        <div className="mt-6 p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
              <CheckCircle className="w-4 h-4" /> Cadastrado no Cloudinary com Sucesso!
            </span>
            <button
              type="button"
              onClick={copiarJson}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md transition-all border border-slate-700"
            >
              {copiado ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiado ? 'Copiado!' : 'Copiar JSON'}
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Copie o trecho abaixo para colar no seu array principal de músicas/obras:
          </p>

          <pre className="p-3 bg-slate-900 rounded-lg text-emerald-300 font-mono text-xs overflow-x-auto border border-slate-800">
            {JSON.stringify(jsonResultado, null, 2)}
          </pre>
        </div>
      )}


      {/* Modal do Termo de Ciência, Autoria e Anuência para Submissão */}
{modalSubmissaoAberto && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    onClick={() => setModalSubmissaoAberto(false)}
  >
    <div
      className="relative flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-800 bg-slate-900 text-slate-200 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Cabeçalho do Modal */}
      <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <h2 className="text-lg font-bold text-white">
          Termo de Ciência, Autoria e Anuência para Submissão de Obra
        </h2>
        <button
          type="button"
          onClick={() => setModalSubmissaoAberto(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          aria-label="Fechar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Conteúdo com rolagem */}
      <div className="space-y-4 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-slate-300">
        <p className="text-xs text-slate-400">
          Versão 1.0 — Submissão e Curadoria | Editora Sossego
        </p>

        <div>
          <h3 className="mb-1 font-semibold text-white">1. Autoria Original e Vedação ao Uso de IA</h3>
          <p>
            O proponente declara ser o legítimo autor ou titular dos direitos da obra enviada (ou
            contar com ciência e anuência dos demais coautores). É expressamente vedada a submissão
            de músicas, letras ou faixas geradas, compostas ou finalizadas por Inteligência
            Artificial.
          </p>
        </div>

        <div>
          <h3 className="mb-1 font-semibold text-white">2. Elegibilidade Editorial Inicial</h3>
          <p>
            A obra submetida à curadoria não deve possuir edição anterior ativa que impeça a
            análise ou o eventual agenciamento editorial nos termos da política da plataforma.
          </p>
        </div>

        <div>
          <h3 className="mb-1 font-semibold text-white">3. Formato Demo e Qualidade de Áudio</h3>
          <p>
            São aceitas versões demo com qualquer formação ou arranjo instrumental desejado pelo
            proponente, desde que o áudio apresente clareza mínima para avaliação e esteja livre
            de ruídos excessivos, distorções severas ou interferências ambientais que
            prejudiquem a escuta.
          </p>
        </div>

        <div>
          <h3 className="mb-1 font-semibold text-white">4. Natureza Avaliativa da Submissão</h3>
          <p>
            O envio da obra destina-se à análise editorial e de repertório da Sossego e não
            implica aprovação automática, publicação na vitrine ou celebração de contrato. As
            condições específicas de publicação e eventual cobrança ou remuneração serão
            apresentadas em etapa própria, caso a obra avance.
          </p>
        </div>
      </div>

      {/* Rodapé do Modal */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-800 px-6 py-4">
        <button
          type="button"
          onClick={() => setModalSubmissaoAberto(false)}
          className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
        >
          Fechar
        </button>
        <button
          type="button"
          onClick={() => {
            setAceiteSubmissao(true);
            setModalSubmissaoAberto(false);
          }}
          className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
        >
          Concordar e fechar
        </button>
      </div>
    </div>
  </div>
)}


    </div>
  );
}