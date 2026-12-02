/*
TEMA: EMPRESA — RECURSOS HUMANOS
Coleção de origem: tmp_funcionarios

ENUNCIADO:
A empresa recebeu um arquivo JSON com funcionários e precisa organizar
os dados para relatórios de RH.

1) Criar a coleção funcionarios com nome, cargo, departamento, salario,
   cidade e data_admissao.
2) Criar funcionarios_sp contendo somente funcionários de SP.
3) Criar um relatório com quantidade e média salarial por departamento.
4) Criar uma lista de funcionários admitidos a partir de 2022, do maior
   salário para o menor, mostrando os 5 primeiros.
5) Criar um relatório com nome completo, juntando nome e sobrenome.

RESOLUÇÃO — adapte os nomes dos campos ao JSON real.
*/

// 1) Transformar a coleção temporária em funcionarios
db.tmp_funcionarios.aggregate([
    { $project: {
        _id: 1,
        nome: 1,
        cargo: 1,
        departamento: 1,
        salario: 1,
        cidade: 1,
        data_admissao: 1
    }},
    { $out: "funcionarios" }
]);

// 2) Filtrar funcionários de SP e salvar
db.funcionarios.aggregate([
    { $match: { estado: "SP" } },
    { $out: "funcionarios_sp" }
]);

// 3) Quantidade e média salarial por departamento
db.funcionarios.aggregate([
    { $group: {
        _id: "$departamento",
        quantidade_funcionarios: { $sum: 1 },
        media_salarial: { $avg: "$salario" }
    }},
    { $sort: { media_salarial: -1 } },
    { $out: "relatorio_departamentos" }
]);

// 4) Funcionários admitidos a partir de 2022 e 5 maiores salários
// Observação: se data_admissao estiver armazenada como texto,
// será necessário converter ou ajustar a comparação.
db.funcionarios.aggregate([
    { $match: { data_admissao: { $gte: ISODate("2022-01-01T00:00:00Z") } } },
    { $sort: { salario: -1 } },
    { $limit: 5 },
    { $out: "top_5_salarios_admissao_2022" }
]);

// 5) Nome completo (se o banco tiver nome e sobrenome separados)
db.funcionarios.aggregate([
    { $project: {
        _id: 0,
        nome_completo: { $concat: ["$nome", " ", "$sobrenome"] },
        cargo: 1,
        departamento: 1
    }},
    { $out: "funcionarios_nome_completo" }
]);
