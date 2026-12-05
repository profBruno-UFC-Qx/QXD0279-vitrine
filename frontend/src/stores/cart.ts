import { defineStore } from "pinia";
import type { ItemCarrinho } from "@/types";

export type { ItemCarrinho } from "@/types";

const CHAVE_CARRINHO = "vitrine-carrinho";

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

function carregarItens(): ItemCarrinho[] {
  const salvo = window.localStorage.getItem(CHAVE_CARRINHO);
  if (!salvo) return itensIniciais.map((item) => ({ ...item }));
  try {
    const itens = JSON.parse(salvo) as ItemCarrinho[];
    return Array.isArray(itens)
      ? itens
      : itensIniciais.map((item) => ({ ...item }));
  } catch {
    window.localStorage.removeItem(CHAVE_CARRINHO);
    return itensIniciais.map((item) => ({ ...item }));
  }
}

export const useCartStore = defineStore("cart", {
  state: () => ({
    itens: carregarItens(),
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
      this.persistir();
    },

    removerItem(id: number): { item: ItemCarrinho; indice: number } | null {
      const indice = this.itens.findIndex((item) => item.id === id);
      if (indice < 0) return null;
      const removido = { item: { ...this.itens[indice] }, indice };
      this.itens.splice(indice, 1);
      this.persistir();
      return removido;
    },

    restaurarItem(item: ItemCarrinho, indice: number): void {
      this.itens.splice(indice, 0, item);
      this.persistir();
    },

    limpar(): void {
      this.itens = [];
      this.persistir();
    },

    persistir(): void {
      window.localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(this.itens));
    },
  },
});
