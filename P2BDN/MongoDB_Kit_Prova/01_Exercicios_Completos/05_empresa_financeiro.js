/*
TEMA: EMPRESA — FINANCEIRO
Coleção de origem: tmp_lancamentos

ENUNCIADO:
O financeiro precisa de um resumo das movimentações.

Campos esperados: descricao, tipo ("Receita" ou "Despesa"),
categoria, valor, data_lancamento.

1) Criar a coleção lancamentos.
2) Somar receitas e despesas por categoria.
3) Filtrar lançamentos com valor maior ou igual a 1000.
4) Calcular média, maior e menor lançamento por tipo.
5) Ordenar os lançamentos do maior valor para o menor.
*/

// 1) Criar coleção
db.tmp_lancamentos.aggregate([
    { $project: {
        _id: 1,
        descricao: 1,
        tipo: 1,
        categoria: 1,
        valor: 1,
        data_lancamento: 1
    }},
    { $out: "lancamentos" }
]);

// 2) Total por tipo e categoria
db.lancamentos.aggregate([
    { $group: {
        _id: { tipo: "$tipo", categoria: "$categoria" },
        total: { $sum: "$valor" },
        quantidade: { $sum: 1 }
    }},
    { $sort: { total: -1 } },
    { $out: "resumo_financeiro" }
]);

// 3) Lançamentos de mil reais ou mais
db.lancamentos.aggregate([
    { $match: { valor: { $gte: 1000 } } }
]);

// 4) Indicadores por tipo
db.lancamentos.aggregate([
    { $group: {
        _id: "$tipo",
        media: { $avg: "$valor" },
        maior: { $max: "$valor" },
        menor: { $min: "$valor" }
    }}
]);

// 5) Ordem decrescente de valor
db.lancamentos.aggregate([
    { $sort: { valor: -1 } }
]);
