import { defineStore } from "pinia";

export type PapelSessao =
  | "VISITANTE"
  | "CLIENTE"
  | "VENDEDOR"
  | "ADMINISTRADOR";

interface SessaoUsuario {
  autenticado: boolean;
  nome: string;
  email: string;
  papel: PapelSessao;
}

const sessaoInicial: SessaoUsuario = {
  autenticado: false,
  nome: "Visitante",
  email: "",
  papel: "VISITANTE",
};

function carregarSessao(): SessaoUsuario {
  const sessaoSalva = window.localStorage.getItem("vitrine-sessao");
  if (!sessaoSalva) return { ...sessaoInicial };

  try {
    return { ...sessaoInicial, ...JSON.parse(sessaoSalva) };
  } catch {
    window.localStorage.removeItem("vitrine-sessao");
    return { ...sessaoInicial };
  }
}

export const useSessionStore = defineStore("session", {
  state: (): SessaoUsuario => carregarSessao(),

  getters: {
    primeiroNome: (estado) => estado.nome.split(/\s+/)[0],
    iniciais: (estado) =>
      estado.nome
        .split(/\s+/)
        .slice(0, 2)
        .map((parte) => parte[0])
        .join("")
        .toUpperCase(),
  },

  actions: {
    persistir(): void {
      window.localStorage.setItem(
        "vitrine-sessao",
        JSON.stringify(this.$state)
      );
    },

    entrar(email: string): PapelSessao {
      const normalizado = email.toLowerCase();

      if (normalizado.includes("admin")) {
        this.$patch({
          autenticado: true,
          nome: "Ana Luísa Mendes",
          email,
          papel: "ADMINISTRADOR",
        });
      } else if (
        normalizado.includes("vendedor") ||
        normalizado.includes("rodrigo")
      ) {
        this.$patch({
          autenticado: true,
          nome: "Rodrigo Vasconcelos",
          email,
          papel: "VENDEDOR",
        });
      } else {
        this.$patch({
          autenticado: true,
          nome: "Mariana Costa",
          email,
          papel: "CLIENTE",
        });
      }

      this.persistir();
      return this.papel;
    },

    sair(): void {
      this.$patch({ ...sessaoInicial });
      window.localStorage.removeItem("vitrine-sessao");
    },
  },
});
