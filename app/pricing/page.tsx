"use client";

import React from "react";
import Link from "next/link";
import {
  Check,
  Sparkles,
  Music,
  Disc,
  Mic2,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

interface Plano {
  id: "avulso" | "projeto" | "artista";
  nome: string;
  subtitulo: string;
  icone: LucideIcon;
  multiplicador: number;
  trilhas: number;
  badge: string | null;
  destaque: boolean;
  beneficios: string[];
  textoBotao: string;
}

export default function PaginaPlanos() {
  // Altere apenas este valor quando o cliente definir o preço unitário (X)
  const precoBase: number = 0;

  const formatarMoeda = (valor: number): string => {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
    });
  };

  const planos: Plano[] = [
    {
      id: "avulso",
      nome: "Plano Avulso",
      subtitulo: "Ideal para vídeos pontuais, teasers e demandas isoladas.",
      icone: Music,
      multiplicador: 1,
      trilhas: 1,
      badge: null,
      destaque: false,
      beneficios: [
        "1 trilha branca hospedada por 12 meses",
        "Player de áudio rápido e responsivo",
        "Link direto para streaming e entrega",
        "Hospedagem de alta disponibilidade",
      ],
      textoBotao: "Começar com 1 trilha",
    },
    {
      id: "projeto",
      nome: "Pacote Projeto",
      subtitulo: "Perfeito para curtas-metragens, peças de teatro e campanhas.",
      icone: Disc,
      multiplicador: 4,
      trilhas: 5,
      badge: "Pague 4, leve 5",
      destaque: true,
      beneficios: [
        "Até 5 trilhas hospedadas por 12 meses",
        "Economia imediata de 20% no pacote",
        "Gestão centralizada no painel",
        "Links individuais para cada faixa",
        "Suporte prioritário na publicação",
      ],
      textoBotao: "Assinar Pacote Projeto",
    },
    {
      id: "artista",
      nome: "Pro + Página do Artista",
      subtitulo:
        "Para compositores e produtores que querem vitrine profissional.",
      icone: Mic2,
      multiplicador: 7,
      trilhas: 10,
      badge: "Pague 7, leve 10",
      destaque: false,
      beneficios: [
        "Até 10 trilhas hospedadas por 12 meses",
        "Economia de 30% no valor por faixa",
        "Página exclusiva do Artista (Portfólio/EPK)",
        "URL personalizada para enviar a diretores",
        "Vitrine profissional com todas as suas obras",
      ],
      textoBotao: "Quero ser Pro + Artista",
    },
  ];

  return (
    <section className="min-h-screen bg-slate-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Planos de Hospedagem Anual
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
            Hospede suas trilhas com qualidade e entrega profissional
          </h1>
          <p className="text-slate-400 text-base sm:text-lg">
            Escolha o volume ideal para o seu momento — desde uma faixa avulsa
            até um catálogo completo com sua própria página de artista.
          </p>
        </div>

        {/* Grid de Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {planos.map((plano) => {
            const Icone = plano.icone;
            const precoTotal = precoBase * plano.multiplicador;
            const precoPorTrilha = precoTotal / plano.trilhas;

            return (
              <div
                key={plano.id}
                className={`relative flex flex-col rounded-2xl p-6 sm:p-8 transition-all ${
                  plano.destaque
                    ? "bg-slate-900 border-2 border-amber-500 shadow-xl shadow-amber-500/10 md:-translate-y-2"
                    : "bg-slate-900/60 border border-slate-800 hover:border-slate-700"
                }`}
              >
                {/* Etiqueta Superior (Badge) */}
                {plano.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span
                      className={`px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase shadow-sm ${
                        plano.destaque
                          ? "bg-amber-500 text-slate-950"
                          : "bg-slate-800 text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {plano.badge}
                    </span>
                  </div>
                )}

                {/* Topo do Card */}
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`p-2.5 rounded-xl ${
                        plano.destaque
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      <Icone className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-semibold text-white">
                      {plano.nome}
                    </h2>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {plano.subtitulo}
                  </p>
                </div>

                {/* Bloco de Preço */}
                <div className="mb-6 pb-6 border-b border-slate-800">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold text-white">
                      {formatarMoeda(precoTotal)}
                    </span>
                    <span className="text-sm text-slate-400">/ ano</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5">
                    Equivale a{" "}
                    <span className="text-slate-200 font-medium">
                      {formatarMoeda(precoPorTrilha)}
                    </span>{" "}
                    por trilha/ano
                  </p>
                </div>

                {/* Lista de Benefícios */}
                <ul className="space-y-3.5 mb-8 flex-1">
                  {plano.beneficios.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm">
                      <Check
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          plano.destaque ? "text-amber-400" : "text-emerald-400"
                        }`}
                      />
                      <span className="text-slate-300">{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Botão de Ação */}
                <Link
                  href={`/submeter?plano=${plano.id}`}
                  className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-colors ${
                    plano.destaque
                      ? "bg-amber-500 hover:bg-amber-400 text-slate-950"
                      : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
                  }`}
                >
                  {plano.textoBotao}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Rodapé informativo */}
        <div className="mt-12 text-center">
          <p className="text-xs text-slate-500">
            Todos os planos têm vigência de 12 meses a partir da publicação.
            Precisa de um volume maior para produtora ou catálogo?{" "}
            <Link
              href="/contato"
              className="text-amber-400 hover:text-amber-300 underline underline-offset-4"
            >
              Fale conosco para um plano sob medida
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}