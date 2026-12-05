export type EstadoRequisicao =
  | "ocioso"
  | "carregando"
  | "sucesso"
  | "erro"
  | "vazio";

export interface RespostaErroApi {
  mensagem?: string;
  erros?: Record<string, string[]>;
}

export interface Pagina<T> {
  itens: T[];
  pagina: number;
  limite: number;
  total: number;
  totalPaginas: number;
}
