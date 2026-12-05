import { defineStore } from "pinia";

export interface ItemCarrinho {
  id: number;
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

const itensIniciais: ItemCarrinho[] = [
  {
    id: 1,
    nome: "Jaqueta Jeans Vintage Oversized",
    categoria: "Jaquetas",
    tamanho: "M",
    cor: "Azul Índigo",
    preco: 189.9,
    quantidade: 1,
    estoque: 1,
    disponivel: true,
    tema: 1,
  },
  {
    id: 2,
    nome: "Camisa de Linho Manga Longa",
    categoria: "Camisas",
    tamanho: "G",
    cor: "Off-White",
    preco: 119.9,
    quantidade: 2,
    estoque: 5,
    disponivel: true,
    tema: 2,
  },
  {
    id: 3,
    nome: "Calça Alfaiataria Reta",
    categoria: "Calças",
    tamanho: "40",
    cor: "Preto",
    preco: 149.9,
    quantidade: 1,
    estoque: 3,
    disponivel: true,
    tema: 3,
  },
];

export const useCartStore = defineStore("cart", {
  state: () => ({
    itens: itensIniciais.map((item) => ({ ...item })) as ItemCarrinho[],
  }),

  getters: {
    totalItens: (estado) =>
      estado.itens.reduce((total, item) => total + item.quantidade, 0),
    subtotal: (estado) =>
      estado.itens
        .filter((item) => item.disponivel)
        .reduce((total, item) => total + item.preco * item.quantidade, 0),
    temIndisponivel: (estado) => estado.itens.some((item) => !item.disponivel),
    desconto(): number {
      return this.subtotal >= 500 ? 20 : 0;
    },
    total(): number {
      return Math.max(0, this.subtotal - this.desconto);
    },
  },

  actions: {
    alterarQuantidade(id: number, alteracao: number): void {
      const item = this.itens.find((produto) => produto.id === id);
      if (!item || !item.disponivel) return;
      item.quantidade = Math.min(
        item.estoque,
        Math.max(1, item.quantidade + alteracao)
      );
    },

    removerItem(id: number): { item: ItemCarrinho; indice: number } | null {
      const indice = this.itens.findIndex((item) => item.id === id);
      if (indice < 0) return null;
      const removido = { item: { ...this.itens[indice] }, indice };
      this.itens.splice(indice, 1);
      return removido;
    },

    restaurarItem(item: ItemCarrinho, indice: number): void {
      this.itens.splice(indice, 0, item);
    },

    limpar(): void {
      this.itens = [];
    },
  },
});
