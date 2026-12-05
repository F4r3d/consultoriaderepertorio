"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from '@/firebase';
import { ArrowLeft, Loader2, Send, AlertCircle, X } from "lucide-react";

type ProfileType = "compositor" | "interprete" | "produtor";

interface FormDataState {
  nome: string;
  email: string;
  senha: string;
  whatsapp: string;
  linkAudio: string;
  mensagem: string;
}

export default function CadastroPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileType>("compositor");
  const [carregando, setCarregando] = useState<boolean>(false);
  const [erro, setErro] = useState<string>("");

  const [aceiteTermos, setAceiteTermos] = useState<boolean>(false);
  const [modalTermosAberto, setModalTermosAberto] = useState<boolean>(false);

  const [formData, setFormData] = useState<FormDataState>({
    nome: "",
    email: "",
    senha: "",
    whatsapp: "",
    linkAudio: "",
    mensagem: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErro("");

      if (!aceiteTermos) {
      setErro("Você precisa concordar com os Termos de Uso e Política de Privacidade.");
      return;
    }
    setCarregando(true);

    try {
      // 1. Cria o usuário no Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email.trim(),
        formData.senha
      );
      const uid = userCredential.user.uid;

      // 2. Salva os dados complementares no Firestore (coleção "usuarios")
      await setDoc(doc(db, "usuarios", uid), {
        uid,
        nome: formData.nome.trim(),
        email: formData.email.trim(),
        whatsapp: formData.whatsapp.trim(),
        perfil: profile,
        linkAudio: formData.linkAudio.trim(),
        mensagem: formData.mensagem.trim(),
        status: "ativo",
        dataRegistro: serverTimestamp(),
        aceiteTermos: true,
        dataAceiteTermos: serverTimestamp(),
        versaoTermos: "1.0",
      });

      // 3. Redireciona direto para o painel já logado
      router.push("/painel");
    } catch (error: unknown) {
      const firebaseError = error as { code?: string };
      if (firebaseError.code === "auth/email-already-in-use") {
        setErro("Este e-mail já está cadastrado. Tente fazer login no painel.");
      } else if (firebaseError.code === "auth/weak-password") {
        setErro("A senha precisa ter pelo menos 6 caracteres.");
      } else {
        setErro("Não foi possível concluir o cadastro. Tente novamente.");
        console.error("Erro no cadastro:", error);
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="bg-slate-950 text-slate-100">
      <div className="max-w-3xl mx-auto px-6 pt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para o início
        </Link>
      </div>

      <section id="cadastro" className="py-10 px-6">
        <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8 sm:p-10 shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-3">Faça parte da Sossego</h2>
            <p className="text-slate-400">Selecione seu perfil abaixo e crie sua conta.</p>

            {/* Seletor de 3 Perfis */}
            <div className="inline-flex flex-wrap justify-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl mt-6">
              <button
                type="button"
                onClick={() => setProfile("compositor")}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  profile === "compositor"
                    ? "bg-amber-500 text-slate-950 shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sou Compositor
              </button>
              <button
                type="button"
                onClick={() => setProfile("interprete")}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  profile === "interprete"
                    ? "bg-amber-500 text-slate-950 shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sou Intérprete
              </button>
              <button
                type="button"
                onClick={() => setProfile("produtor")}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  profile === "produtor"
                    ? "bg-amber-500 text-slate-950 shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sou Produtor
              </button>
            </div>
          </div>

          {erro && (
            <div className="mb-6 flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{erro}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Linha 1: Nome Completo e WhatsApp */}
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Nome Completo <span className="text-amber-400 ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  name="nome"
                  required
                  value={formData.nome}
                  onChange={handleChange}
                  placeholder="Seu nome ou nome artístico"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  WhatsApp <span className="text-amber-400 ml-0.5">*</span>
                </label>
                <input
                  type="tel"
                  name="whatsapp"
                  required
                  value={formData.whatsapp}
                  onChange={handleChange}
                  placeholder="(00) 00000-0000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            {/* Linha 2: E-mail e Senha */}
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  E-mail <span className="text-amber-400 ml-0.5">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="seuemail@exemplo.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Senha de Acesso <span className="text-amber-400 ml-0.5">*</span>
                </label>
                <input
                  type="password"
                  name="senha"
                  required
                  minLength={6}
                  value={formData.senha}
                  onChange={handleChange}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            {/* Linha 3: Link de Trabalho (Opcional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                {profile === "compositor"
                  ? "Link de demonstração/guia (Drive, Soundcloud, YouTube)"
                  : "Link do seu trabalho/portfólio"}
                <span className="text-slate-500 text-[10px] normal-case ml-1 font-normal">(opcional)</span>
              </label>
              <input
                type="url"
                name="linkAudio"
                value={formData.linkAudio}
                onChange={handleChange}
                placeholder="https://"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            {/* Linha 4: Observações (Opcional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Observações / Mensagem
                <span className="text-slate-500 text-[10px] normal-case ml-1 font-normal">(opcional)</span>
              </label>
              <textarea
                name="mensagem"
                rows={3}
                value={formData.mensagem}
                onChange={handleChange}
                placeholder={
                  profile === "compositor"
                    ? "Fale brevemente sobre o seu estilo de composição..."
                    : profile === "interprete"
                    ? "Descreva seu estilo vocal e o repertório que procura..."
                    : "Descreva os projetos ou trilhas que você busca..."
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors resize-none"
              />
            </div>

            {/* Aceite dos Termos de Uso e Privacidade */}
<div className="flex items-start gap-3 pt-2">
  <input
    id="aceiteTermos"
    type="checkbox"
    checked={aceiteTermos}
    onChange={(e) => setAceiteTermos(e.target.checked)}
    required
    className="mt-1 h-4 w-4 rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-500 cursor-pointer"
  />
  <label htmlFor="aceiteTermos" className="text-xs text-slate-400 leading-relaxed">
    Li e concordo com os{" "}
    <button
      type="button"
      onClick={() => setModalTermosAberto(true)}
      className="text-amber-400 hover:text-amber-300 underline font-semibold cursor-pointer"
    >
      Termos de Uso e Política de Privacidade
    </button>{" "}
    da plataforma Sossego.
  </label>
</div>

            <button
              type="submit"
              disabled={carregando}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold py-4 rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 mt-4 cursor-pointer"
            >
              {carregando ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Criando conta...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" /> Concluir Cadastro
                </>
              )}
            </button>
          </form>
        </div>
      </section>

    {/* Modal de Termos de Uso e Política de Privacidade */}
{modalTermosAberto && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    onClick={() => setModalTermosAberto(false)}
  >
    <div
      className="relative flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-800 bg-slate-900 text-slate-200 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Cabeçalho do Modal */}
      <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <h2 className="text-lg font-bold text-white">
          Termos de Uso e Política de Privacidade
        </h2>
        <button
          type="button"
          onClick={() => setModalTermosAberto(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          aria-label="Fechar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Conteúdo com rolagem */}
      <div className="space-y-4 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-slate-300">
        <p className="text-xs text-slate-400">
          Versão 1.0 — Consultoria de Repertório | Editora Sossego
        </p>

        <div>
          <h3 className="mb-1 font-semibold text-white">1. Objeto da Plataforma</h3>
          <p>
            A plataforma <strong>Sossego — Edição Ativa &amp; Pitching Musical</strong> conecta
            compositores, intérpretes e produtores para audição, curadoria e prospecção de
            repertório musical.
          </p>
        </div>

        <div>
          <h3 className="mb-1 font-semibold text-white">2. Privacidade e Proteção de Dados (LGPD)</h3>
          <p>
            Os dados fornecidos no cadastro (nome, e-mail, WhatsApp e links profissionais) são
            utilizados exclusivamente para identificação da conta, comunicação sobre curadoria ou
            oportunidades de repertório e operação segura da plataforma, em conformidade com a Lei
            Geral de Proteção de Dados (Lei nº 13.709/2018). Você poderá solicitar a atualização
            ou exclusão de seus dados a qualquer momento pelos canais oficiais da Editora Sossego.
          </p>
        </div>

        <div>
          <h3 className="mb-1 font-semibold text-white">3. Direitos Autorais e Uso do Catálogo</h3>
          <p>
            Todas as obras musicais, letras, fonogramas e demos disponibilizados na plataforma são
            protegidos pela Lei de Direitos Autorais (Lei nº 9.610/1998). A audição na vitrine
            não concede licença de gravação, reprodução, download não autorizado ou uso comercial.
            Qualquer utilização de obra exige autorização prévia e formalização contratual com a
            Editora Sossego e respectivos titulares.
          </p>
        </div>

        <div>
          <h3 className="mb-1 font-semibold text-white">4. Submissão de Obras e Etapas Posteriores</h3>
          <p>
            O envio de obras para avaliação de curadoria, bem como a eventual publicação na vitrine
            ou celebração de contrato de edição, obedecerão a termos específicos apresentados no
            momento de cada etapa.
          </p>
        </div>
      </div>

      {/* Rodapé do Modal */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-800 px-6 py-4">
        <button
          type="button"
          onClick={() => setModalTermosAberto(false)}
          className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
        >
          Fechar
        </button>
        <button
          type="button"
          onClick={() => {
            setAceiteTermos(true);
            setModalTermosAberto(false);
          }}
          className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
        >
          Concordar e fechar
        </button>
      </div>
    </div>
  </div>
)}


    </main>
  );
}