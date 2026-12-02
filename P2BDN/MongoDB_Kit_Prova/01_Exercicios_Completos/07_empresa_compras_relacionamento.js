/*
TEMA: EMPRESA — COMPRAS E RELACIONAMENTO COM FORNECEDORES
Coleções: tmp_compras e fornecedores

ENUNCIADO:
1) Criar compras com fornecedorId, data, valor, itens e situacao.
2) Selecionar compras aprovadas.
3) Separar os itens das compras.
4) Relacionar compras com fornecedores.
5) Calcular o total comprado por fornecedor e ordenar do maior para o menor.
*/

// 1) Criar coleção compras
db.tmp_compras.aggregate([
    { $project: {
        _id: 1,
        fornecedorId: 1,
        data: 1,
        valor: 1,
        itens: 1,
        situacao: 1
    }},
    { $out: "compras" }
]);

// 2) Compras aprovadas
db.compras.aggregate([
    { $match: { situacao: "Aprovada" } }
]);

// 3) Separar itens
db.compras.aggregate([
    { $unwind: "$itens" },
    { $project: {
        fornecedorId: 1,
        produto: "$itens.produto",
        quantidade: "$itens.quantidade"
    }}
]);

// 4) Relacionar compras e fornecedores
db.compras.aggregate([
    { $lookup: {
        from: "fornecedores",
        localField: "fornecedorId",
        foreignField: "_id",
        as: "fornecedor"
    }},
    { $unwind: "$fornecedor" },
    { $project: {
        valor: 1,
        data: 1,
        nome_fornecedor: "$fornecedor.nome"
    }},
    { $out: "compras_fornecedores" }
]);

// 5) Total comprado por fornecedor
db.compras.aggregate([
    { $group: {
        _id: "$fornecedorId",
        total_comprado: { $sum: "$valor" },
        quantidade_compras: { $sum: 1 }
    }},
    { $sort: { total_comprado: -1 } },
    { $out: "total_compras_fornecedor" }
]);
