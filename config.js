/* Atacarejo do Vale: dados da loja e catálogo. Edite aqui: nomes, preços, fotos e contatos.
   Preços e fotos são PROVISÓRIOS (exemplo). */
window.LOJA = {
  nome: "Atacarejo do Vale",
  whatsapp: "5587991704414",            // provisório
  whatsappTexto: "87 99170-4414",
  lojas: [
    { id: "centro", nome: "Loja Centro", endereco: "Endereço a confirmar", horario: "Horário a confirmar" }
  ],
  departamentos: [
    { id: "mercearia",  nome: "Mercearia" },
    { id: "hortifruti", nome: "Hortifrúti" },
    { id: "acougue",    nome: "Açougue" },
    { id: "laticinios", nome: "Laticínios" },
    { id: "padaria",    nome: "Padaria" },
    { id: "fardos",     nome: "Caixas e fardos" }
  ]
};

/* preco = preço unitário (varejo). atacado = { min: quantidade mínima, preco: preço de cada unidade a partir dela } */
window.PRODUTOS = [
  { id: "arroz",    nome: "Arroz branco tipo 1",   detalhe: "Pacote 5 kg",   dep: "mercearia",  foto: "arroz",    preco: 24.90, atacado: { min: 5,  preco: 23.49 }, oferta: true,  maisVendido: true },
  { id: "oleo",     nome: "Óleo de soja",          detalhe: "Garrafa 900 ml", dep: "mercearia", foto: "oleo",     preco: 6.99,  atacado: { min: 12, preco: 6.49 },  oferta: true,  maisVendido: true },
  { id: "banana",   nome: "Banana prata",          detalhe: "Preço por kg",  dep: "hortifruti", foto: "banana",   preco: 4.99,  atacado: { min: 5,  preco: 4.49 },  oferta: true,  maisVendido: true, kg: true },
  { id: "leite",    nome: "Leite integral",        detalhe: "Caixa 1 L",     dep: "laticinios", foto: "leite",    preco: 4.59,  atacado: { min: 12, preco: 4.29 },  oferta: true,  maisVendido: true },
  { id: "feijao",   nome: "Feijão carioca",        detalhe: "Pacote 1 kg",   dep: "mercearia",  foto: "feijao",   preco: 7.49,  atacado: { min: 10, preco: 6.99 },  maisVendido: true },
  { id: "carne",    nome: "Patinho bovino",        detalhe: "Preço por kg",  dep: "acougue",    foto: "carne",    preco: 39.90, atacado: { min: 3,  preco: 37.90 }, oferta: true, kg: true },
  { id: "maca",     nome: "Maçã gala",             detalhe: "Preço por kg",  dep: "hortifruti", foto: "maca",     preco: 9.98,  atacado: { min: 3,  preco: 8.99 },  kg: true },
  { id: "alface",   nome: "Alface crespa",         detalhe: "Unidade",       dep: "hortifruti", foto: "alface",   preco: 2.99,  atacado: { min: 6,  preco: 2.49 } },
  { id: "pao",      nome: "Pão de forma",          detalhe: "Pacote 500 g",  dep: "padaria",    foto: "pao",      preco: 7.99,  atacado: { min: 6,  preco: 7.29 },  maisVendido: true },
  { id: "leite-cx", nome: "Leite integral",        detalhe: "Fardo com 12 caixas de 1 L", dep: "fardos", foto: "leite-cx", preco: 52.90, atacado: { min: 3, preco: 49.90 }, oferta: true },
  { id: "oleo-cx",  nome: "Óleo de soja",          detalhe: "Caixa com 20 garrafas de 900 ml", dep: "fardos", foto: "oleo", preco: 129.90, atacado: { min: 2, preco: 124.90 } }
];
