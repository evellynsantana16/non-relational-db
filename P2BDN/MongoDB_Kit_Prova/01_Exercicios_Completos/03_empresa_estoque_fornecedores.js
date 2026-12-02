/*
TEMA: EMPRESA — ESTOQUE E FORNECEDORES
Coleções de origem: tmp_estoque e fornecedores

ENUNCIADO:
O setor de compras precisa controlar o estoque.

1) Criar estoque com produto, categoria, quantidade, estoque_minimo,
   preco_unitario e fornecedorId.
2) Encontrar produtos com quantidade menor ou igual ao estoque mínimo.
3) Calcular o valor total em estoque por categoria.
4) Relacionar os produtos com seus fornecedores.
5) Mostrar os 10 produtos com menor quantidade.
*/

// 1) Criar coleção estoque
db.tmp_estoque.aggregate([
    { $project: {
        _id: 1,
        produto: 1,
        categoria: 1,
        quantidade: 1,
        estoque_minimo: 1,
        preco_unitario: 1,
        fornecedorId: 1
    }},
    { $out: "estoque" }
]);

// 2) Produtos que precisam de reposição
db.estoque.aggregate([
    { $match: {
        $expr: { $lte: ["$quantidade", "$estoque_minimo"] }
    }},
    { $sort: { quantidade: 1 } },
    { $out: "produtos_reposicao" }
]);

// 3) Valor total em estoque por categoria
db.estoque.aggregate([
    { $group: {
        _id: "$categoria",
        valor_total: {
            $sum: { $multiply: ["$quantidade", "$preco_unitario"] }
        }
    }},
    { $sort: { valor_total: -1 } },
    { $out: "valor_estoque_categoria" }
]);

// 4) Relacionar produtos aos fornecedores
db.estoque.aggregate([
    { $lookup: {
        from: "fornecedores",
        localField: "fornecedorId",
        foreignField: "_id",
        as: "fornecedor"
    }},
    { $unwind: "$fornecedor" },
    { $project: {
        produto: 1,
        quantidade: 1,
        nome_fornecedor: "$fornecedor.nome",
        contato_fornecedor: "$fornecedor.email"
    }},
    { $out: "estoque_fornecedores" }
]);

// 5) Dez produtos com menor quantidade
db.estoque.aggregate([
    { $sort: { quantidade: 1 } },
    { $limit: 10 },
    { $out: "dez_menores_estoques" }
]);
