export interface ItemCarrinho {
  id: number;
  produtoId: number;
  nome: string;
  categoria: string;
  tamanho: string;
  cor: string;
  preco: number;
  quantidade: number;
  estoque: number;
  disponivel: boolean;
  tema: number;
}
