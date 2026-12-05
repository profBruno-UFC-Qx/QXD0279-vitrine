import { defineStore } from "pinia";
import type {
  JwtPayload,
  PapelSessao,
  PapelUsuario,
  SessaoPersistida,
  UsuarioAutenticado,
} from "@/types";

export type { PapelSessao } from "@/types";

interface SessionState extends SessaoPersistida {
  sessaoExpirada: boolean;
}

const CHAVE_SESSAO = "vitrine-sessao";
const DURACAO_TOKEN_SEGUNDOS = 60 * 60;

const sessaoInicial: SessionState = {
  autenticado: false,
  nome: "Visitante",
  email: "",
  papel: "VISITANTE",
  token: null,
  sessaoExpirada: false,
};

function codificarBase64Url(valor: object): string {
  return window
    .btoa(JSON.stringify(valor))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function decodificarPayload(token: string): JwtPayload | null {
  try {
    const parte = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const normalizada = parte.padEnd(Math.ceil(parte.length / 4) * 4, "=");
    return JSON.parse(window.atob(normalizada)) as JwtPayload;
  } catch {
    return null;
  }
}

function criarTokenSimulado(usuario: UsuarioAutenticado): string {
  const agora = Math.floor(Date.now() / 1000);
  const cabecalho = codificarBase64Url({ alg: "HS256", typ: "JWT" });
  const payload = codificarBase64Url({
    sub: usuario.id,
    email: usuario.email,
    papel: usuario.papel,
    iat: agora,
    exp: agora + DURACAO_TOKEN_SEGUNDOS,
  });
  return `${cabecalho}.${payload}.assinatura-simulada`;
}

function tokenValido(token: string | null): boolean {
  if (!token) return false;
  const payload = decodificarPayload(token);
  return Boolean(payload && payload.exp * 1000 > Date.now());
}

function carregarSessao(): SessionState {
  const sessaoSalva = window.localStorage.getItem(CHAVE_SESSAO);
  if (!sessaoSalva) return { ...sessaoInicial };

  try {
    const salva = JSON.parse(sessaoSalva) as Partial<SessaoPersistida>;
    if (!salva.autenticado || salva.papel === "VISITANTE")
      return { ...sessaoInicial };

    let token = salva.token ?? null;
    if (!token && salva.nome && salva.email && salva.papel) {
      token = criarTokenSimulado({
        id:
          salva.papel === "ADMINISTRADOR"
            ? 1
            : salva.papel === "VENDEDOR"
            ? 2
            : 3,
        nome: salva.nome,
        email: salva.email,
        papel: salva.papel as PapelUsuario,
      });
    }

    if (!tokenValido(token)) {
      window.localStorage.removeItem(CHAVE_SESSAO);
      return { ...sessaoInicial, sessaoExpirada: true };
    }

    return {
      autenticado: true,
      nome: salva.nome ?? "",
      email: salva.email ?? "",
      papel: salva.papel as PapelUsuario,
      token,
      sessaoExpirada: false,
    };
  } catch {
    window.localStorage.removeItem(CHAVE_SESSAO);
    return { ...sessaoInicial };
  }
}

export const useSessionStore = defineStore("session", {
  state: (): SessionState => carregarSessao(),

  getters: {
    primeiroNome: (estado) => estado.nome.split(/\s+/)[0],
    iniciais: (estado) =>
      estado.nome
        .split(/\s+/)
        .slice(0, 2)
        .map((parte) => parte[0])
        .join("")
        .toUpperCase(),
    usuario: (estado): UsuarioAutenticado | null =>
      estado.autenticado && estado.papel !== "VISITANTE"
        ? {
            id:
              estado.papel === "ADMINISTRADOR"
                ? 1
                : estado.papel === "VENDEDOR"
                ? 2
                : 3,
            nome: estado.nome,
            email: estado.email,
            papel: estado.papel,
          }
        : null,
  },

  actions: {
    persistir(): void {
      const dados: SessaoPersistida = {
        autenticado: this.autenticado,
        nome: this.nome,
        email: this.email,
        papel: this.papel,
        token: this.token,
      };
      window.localStorage.setItem(CHAVE_SESSAO, JSON.stringify(dados));
    },

    entrar(email: string): PapelSessao {
      const normalizado = email.toLowerCase();
      const usuario: UsuarioAutenticado = normalizado.includes("admin")
        ? { id: 1, nome: "Ana Luísa Mendes", email, papel: "ADMINISTRADOR" }
        : normalizado.includes("vendedor") || normalizado.includes("rodrigo")
        ? { id: 2, nome: "Rodrigo Vasconcelos", email, papel: "VENDEDOR" }
        : { id: 3, nome: "Mariana Costa", email, papel: "CLIENTE" };

      this.$patch({
        autenticado: true,
        nome: usuario.nome,
        email: usuario.email,
        papel: usuario.papel,
        token: criarTokenSimulado(usuario),
        sessaoExpirada: false,
      });
      this.persistir();
      return this.papel;
    },

    validarSessao(): boolean {
      if (!this.autenticado) return false;
      if (tokenValido(this.token)) return true;
      this.expirarSessao();
      return false;
    },

    atualizarPerfil(nome: string, email: string): void {
      if (!this.autenticado) return;
      this.nome = nome;
      this.email = email;
      this.persistir();
    },

    expirarSessao(): void {
      this.$patch({ ...sessaoInicial, sessaoExpirada: true });
      window.localStorage.removeItem(CHAVE_SESSAO);
    },

    sair(): void {
      this.$patch({ ...sessaoInicial });
      window.localStorage.removeItem(CHAVE_SESSAO);
    },
  },
});
