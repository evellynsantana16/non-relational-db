/*
TEMA: EMPRESA — VENDAS E PEDIDOS
Coleções: tmp_pedidos, clientes, produtos

ENUNCIADO:
Uma empresa precisa analisar seus pedidos.

1) Criar pedidos selecionando numero, clienteId, data_pedido, itens e status.
2) Listar pedidos com status "Concluido".
3) Separar os itens de cada pedido.
4) Calcular o total vendido por produto.
5) Relacionar cada pedido ao cliente.
6) Salvar um relatório com cliente, número do pedido e status.

Considere que itens é um array de objetos, por exemplo:
itens: [{ produto: "Notebook", quantidade: 2, valor_unitario: 3500 }]
*/

// 1) Criar coleção pedidos
db.tmp_pedidos.aggregate([
    { $project: {
        _id: 1,
        numero: 1,
        clienteId: 1,
        data_pedido: 1,
        itens: 1,
        status: 1
    }},
    { $out: "pedidos" }
]);

// 2) Pedidos concluídos
db.pedidos.aggregate([
    { $match: { status: "Concluido" } }
]);

// 3) Separar os itens do array
db.pedidos.aggregate([
    { $unwind: "$itens" },
    { $project: {
        numero: 1,
        produto: "$itens.produto",
        quantidade: "$itens.quantidade",
        valor_unitario: "$itens.valor_unitario"
    }},
    { $out: "itens_pedidos" }
]);

// 4) Total vendido por produto
db.pedidos.aggregate([
    { $unwind: "$itens" },
    { $group: {
        _id: "$itens.produto",
        quantidade_vendida: { $sum: "$itens.quantidade" },
        total_vendido: {
            $sum: {
                $multiply: ["$itens.quantidade", "$itens.valor_unitario"]
            }
        }
    }},
    { $sort: { total_vendido: -1 } },
    { $out: "vendas_por_produto" }
]);

// 5 e 6) Relacionar pedido com cliente.
// clienteId deve guardar o mesmo valor/tipo do _id na coleção clientes.
db.pedidos.aggregate([
    { $lookup: {
        from: "clientes",
        localField: "clienteId",
        foreignField: "_id",
        as: "cliente"
    }},
    { $unwind: "$cliente" },
    { $project: {
        _id: 0,
        numero: 1,
        status: 1,
        nome_cliente: "$cliente.nome"
    }},
    { $out: "relatorio_pedidos_clientes" }
]);
