export interface Anuncio {
  id: number
  nomeDoItem: string
  descricao: string
  endereco: string
  preco: number
  categoria: string
  tamanho: string
  condicao: string
  cor: string
  composicao: string
}

export const anuncios: Anuncio[] = [
  {
    id: 1,
    nomeDoItem: "Camiseta Básica Preta",
    descricao: "Camiseta masculina preta, 100% algodão, tamanho M.",
    endereco: "Rua das Flores, 120 - Centro",
    preco: 39.90,
    categoria: "Camisetas",
    tamanho: "M",
    condicao: "Bom estado",
    cor: "Preto",
    composicao: "100% algodão"
  },
  {
    id: 2,
    nomeDoItem: "Calça Jeans Azul",
    descricao: "Calça jeans azul tradicional, corte slim, tamanho 42.",
    endereco: "Av. Santos Dumont, 850 - Aldeota",
    preco: 119.90,
    categoria: "Calças",
    tamanho: "42",
    condicao: "Ótimo estado",
    cor: "Azul",
    composicao: "Jeans"
  },
  {
    id: 3,
    nomeDoItem: "Moletom Cinza",
    descricao: "Moletom cinza com capuz, confortável para dias frios, tamanho G.",
    endereco: "Rua José Vilar, 430 - Meireles",
    preco: 89.90,
    categoria: "Moletons",
    tamanho: "G",
    condicao: "Bom estado",
    cor: "Cinza",
    composicao: "Algodão e poliéster"
  },
  {
    id: 4,
    nomeDoItem: "Camisa Social Branca",
    descricao: "Camisa social branca de manga longa, tamanho M.",
    endereco: "Av. Beira Mar, 1500 - Meireles",
    preco: 99.90,
    categoria: "Camisas",
    tamanho: "M",
    condicao: "Excelente estado",
    cor: "Branco",
    composicao: "Algodão"
  },
  {
    id: 5,
    nomeDoItem: "Bermuda Jeans",
    descricao: "Bermuda jeans azul clara, modelo casual, tamanho 40.",
    endereco: "Rua Monsenhor Tabosa, 320 - Centro",
    preco: 69.90,
    categoria: "Bermudas",
    tamanho: "40",
    condicao: "Bom estado",
    cor: "Azul claro",
    composicao: "Jeans"
  },
  {
    id: 6,
    nomeDoItem: "Jaqueta Corta-Vento",
    descricao: "Jaqueta corta-vento leve, ideal para atividades ao ar livre, tamanho G.",
    endereco: "Av. Washington Soares, 2100 - Edson Queiroz",
    preco: 129.90,
    categoria: "Jaquetas",
    tamanho: "G",
    condicao: "Ótimo estado",
    cor: "Preto",
    composicao: "Poliéster"
  },
  {
    id: 7,
    nomeDoItem: "Vestido Floral",
    descricao: "Vestido estampado com flores, tecido leve e confortável, tamanho M.",
    endereco: "Rua Dom Luís, 700 - Aldeota",
    preco: 109.90,
    categoria: "Vestidos",
    tamanho: "M",
    condicao: "Excelente estado",
    cor: "Floral",
    composicao: "Viscose"
  },
  {
    id: 8,
    nomeDoItem: "Tênis Casual Branco",
    descricao: "Tênis casual branco de uso diário, tamanho 41.",
    endereco: "Av. Bezerra de Menezes, 950 - Fátima",
    preco: 149.90,
    categoria: "Calçados",
    tamanho: "41",
    condicao: "Bom estado",
    cor: "Branco",
    composicao: "Tecido e borracha"
  }
]
