/*
TEMA: EMPRESA — CLIENTES E MARKETING
Coleção de origem: tmp_clientes

ENUNCIADO:
A equipe de marketing deseja segmentar os clientes.

1) Criar clientes com nome, email, cidade, estado, idade e interesses.
2) Selecionar clientes maiores ou iguais a 18 anos.
3) Selecionar clientes de Jaú OU Bauru.
4) Separar os interesses (array) dos clientes.
5) Contar quantos clientes demonstraram interesse em cada tema.
6) Selecionar uma amostra aleatória de 5 clientes.
*/

// 1) Criar coleção clientes
db.tmp_clientes.aggregate([
    { $project: {
        _id: 1,
        nome: 1,
        email: 1,
        cidade: 1,
        estado: 1,
        idade: 1,
        interesses: 1
    }},
    { $out: "clientes" }
]);

// 2) Clientes maiores ou iguais a 18 anos
db.clientes.aggregate([
    { $match: { idade: { $gte: 18 } } }
]);

// 3) Clientes de Jaú ou Bauru
db.clientes.aggregate([
    { $match: { cidade: { $in: ["Jaú", "Bauru"] } } }
]);

// 4 e 5) Separar interesses e contar ocorrência de cada interesse
db.clientes.aggregate([
    { $unwind: "$interesses" },
    { $group: {
        _id: "$interesses",
        quantidade_clientes: { $sum: 1 }
    }},
    { $sort: { quantidade_clientes: -1 } },
    { $out: "interesses_populares" }
]);

// 6) Amostra aleatória de cinco clientes
db.clientes.aggregate([
    { $sample: { size: 5 } },
    { $out: "amostra_clientes" }
]);
