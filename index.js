const { ApolloServer, gql } = require('apollo-server');

// === DADOS DE EXEMPLO ===
// Listas simulando banco de dados em memória

// Clientes cadastrados
const clientes = [
  { id: '1', nome: 'Alice', email: 'alice@example.com', telefone: '123456789' },
  { id: '2', nome: 'Bob', email: 'bob@example.com', telefone: '987654321' },
];

// Produtos disponíveis
const produtos = [
  { id: '1', nome: 'Notebook', preco: 2000, estoque: 5 },
  { id: '2', nome: 'Mouse', preco: 50, estoque: 10 },
];

// Relação de compras: quais produtos cada cliente adquiriu
const compras = [
  { clienteId: '1', produtoId: '1' }, // Alice comprou Notebook
  { clienteId: '1', produtoId: '2' }, // Alice comprou Mouse
  { clienteId: '2', produtoId: '2' }, // Bob comprou Mouse
];

// === DEFINIÇÃO DO SCHEMA ===

// A sintaxe gql usa SDL (Schema Definition Language) do GraphQL.
// Regras importantes:
// - Tipos são declarados com 'type' seguido do nome e chaves.
// - Campos possuem nome, tipo e opcionalidade (! indica campo obrigatório).
// - Pode-se definir Query e Mutation para operações.
// - Tipos podem se referenciar entre si para formar relacionamentos.
const typeDefs = gql`
  # Tipo Cliente representa um usuário do sistema
  type Cliente {
    id: ID!                # ID único obrigatório
    nome: String!          # Nome do cliente obrigatório
    email: String!         # Email obrigatório
    telefone: String       # Telefone opcional (pode ser nulo)
    produtos: [Produto!]!  # Lista de produtos comprados (não nula, com itens não nulos)
  }

  # Tipo Produto representa um item à venda
  type Produto {
    id: ID!                # ID único obrigatório
    nome: String!          # Nome do produto obrigatório
    preco: Float!          # Preço com ponto flutuante obrigatório
    estoque: Int!          # Quantidade em estoque obrigatória
  }

  # Query define as operações de leitura que o cliente pode fazer
  type Query {
    # Consulta um cliente pelo id (parâmetro obrigatório)
    cliente(id: ID!): Cliente

    # Consulta produtos com filtro opcional de estoque mínimo
    produtos(estoqueMin: Int): [Produto]
  }
`;

// === RESOLVERS ===
// Os resolvers são funções responsáveis por fornecer os dados para cada campo do schema.
// A estrutura espelha o schema definido.

const resolvers = {
  Query: {
    // Resolver para 'cliente', recebe o argumento 'id'
    cliente: (_, { id }) => {
      // Busca na lista de clientes o cliente com o id correspondente
      return clientes.find(c => c.id === id);
    },

    // Resolver para 'produtos', recebe argumento opcional 'estoqueMin' com valor padrão 0
    produtos: (_, { estoqueMin = 0 }) => {
      // Filtra produtos que tenham estoque >= estoqueMin
      return produtos.filter(p => p.estoque >= estoqueMin);
    },
  },

  // Resolver para o campo aninhado 'produtos' do tipo Cliente
  Cliente: {
    produtos: (cliente) => {
      // Busca todas as compras associadas ao cliente pelo id
      const produtosCompradosIds = compras
        .filter(c => c.clienteId === cliente.id)
        .map(c => c.produtoId);

      // Retorna os produtos que correspondem aos ids das compras
      return produtos.filter(p => produtosCompradosIds.includes(p.id));
    }
  }
};

// === CRIAÇÃO E INICIALIZAÇÃO DO SERVIDOR ===
const server = new ApolloServer({
  typeDefs,   // Schema GraphQL
  resolvers,  // Funções para buscar os dados
});

// O servidor é iniciado e escuta em uma porta aleatória
server.listen().then(({ url }) => {
  console.log(`Servidor rodando em ${url}`);
});
