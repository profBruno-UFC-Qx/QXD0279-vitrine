import { pinia } from "@/stores";
import { useSessionStore } from "@/stores/session";
import type { RespostaErroApi } from "@/types";

const API_URL = process.env.VUE_APP_API_URL ?? "http://localhost:3000/api";

interface OpcoesApi extends RequestInit {
  autenticado?: boolean;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    mensagem: string,
    public detalhes?: RespostaErroApi
  ) {
    super(mensagem);
    this.name = "ApiError";
  }
}

function redirecionarSessaoExpirada(): void {
  const sessionStore = useSessionStore(pinia);
  const destino = window.location.hash.slice(1) || "/";
  sessionStore.expirarSessao();
  window.location.hash = `#/login?motivo=expirada&redirect=${encodeURIComponent(
    destino
  )}`;
}

async function requisicao<T>(
  caminho: string,
  opcoes: OpcoesApi = {}
): Promise<T> {
  const sessionStore = useSessionStore(pinia);
  const {
    autenticado = true,
    headers: headersRecebidos,
    ...configuracao
  } = opcoes;
  const headers = new Headers(headersRecebidos);

  if (
    configuracao.body &&
    !(configuracao.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (autenticado && sessionStore.token) {
    if (!sessionStore.validarSessao()) {
      redirecionarSessaoExpirada();
      throw new ApiError(401, "Sua sessão expirou. Entre novamente.");
    }
    headers.set("Authorization", `Bearer ${sessionStore.token}`);
  }

  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      ...configuracao,
      headers,
    });
  } catch {
    throw new ApiError(0, "Não foi possível conectar ao servidor.");
  }

  if (resposta.status === 401) {
    redirecionarSessaoExpirada();
    throw new ApiError(401, "Sua sessão expirou. Entre novamente.");
  }

  const possuiConteudo = resposta.status !== 204;
  const dados = possuiConteudo ? await resposta.json().catch(() => null) : null;

  if (!resposta.ok) {
    const erro = (dados ?? {}) as RespostaErroApi;
    throw new ApiError(
      resposta.status,
      erro.mensagem ?? "Não foi possível concluir a operação.",
      erro
    );
  }

  return dados as T;
}

export const api = {
  get: <T>(caminho: string, opcoes?: OpcoesApi) =>
    requisicao<T>(caminho, { ...opcoes, method: "GET" }),
  post: <T>(caminho: string, corpo?: unknown, opcoes?: OpcoesApi) =>
    requisicao<T>(caminho, {
      ...opcoes,
      method: "POST",
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    }),
  put: <T>(caminho: string, corpo?: unknown, opcoes?: OpcoesApi) =>
    requisicao<T>(caminho, {
      ...opcoes,
      method: "PUT",
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    }),
  patch: <T>(caminho: string, corpo?: unknown, opcoes?: OpcoesApi) =>
    requisicao<T>(caminho, {
      ...opcoes,
      method: "PATCH",
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    }),
  delete: <T>(caminho: string, opcoes?: OpcoesApi) =>
    requisicao<T>(caminho, { ...opcoes, method: "DELETE" }),
};
