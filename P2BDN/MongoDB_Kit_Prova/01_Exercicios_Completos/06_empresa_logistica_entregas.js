/*
TEMA: EMPRESA — LOGÍSTICA E ENTREGAS
Coleção de origem: tmp_entregas

ENUNCIADO:
A logística deseja acompanhar as entregas.

Campos esperados: codigo, cidade_destino, estado, status, distancia_km,
valor_frete, transportadora, ocorrencias (array).

1) Criar entregas com os campos necessários.
2) Filtrar entregas atrasadas ou em rota.
3) Calcular distância média e frete total por transportadora.
4) Separar as ocorrências de cada entrega.
5) Listar as 8 entregas de maior distância.
*/

// 1) Criar coleção entregas
db.tmp_entregas.aggregate([
    { $project: {
        _id: 1,
        codigo: 1,
        cidade_destino: 1,
        estado: 1,
        status: 1,
        distancia_km: 1,
        valor_frete: 1,
        transportadora: 1,
        ocorrencias: 1
    }},
    { $out: "entregas" }
]);

// 2) Atrasadas OU em rota
db.entregas.aggregate([
    { $match: { $or: [
        { status: "Atrasada" },
        { status: "Em rota" }
    ]}}
]);

// 3) Indicadores por transportadora
db.entregas.aggregate([
    { $group: {
        _id: "$transportadora",
        distancia_media: { $avg: "$distancia_km" },
        total_fretes: { $sum: "$valor_frete" },
        quantidade_entregas: { $sum: 1 }
    }},
    { $sort: { total_fretes: -1 } },
    { $out: "indicadores_transportadoras" }
]);

// 4) Separar ocorrências
db.entregas.aggregate([
    { $unwind: "$ocorrencias" },
    { $project: {
        codigo: 1,
        transportadora: 1,
        ocorrencia: "$ocorrencias"
    }},
    { $out: "ocorrencias_entregas" }
]);

// 5) Oito maiores distâncias
db.entregas.aggregate([
    { $sort: { distancia_km: -1 } },
    { $limit: 8 }
]);
