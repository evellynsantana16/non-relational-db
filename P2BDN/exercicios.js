// ==========================================
// 1. $lookup - RELACIONAR COLEÇÕES
// Enunciado: Relacione pets aos seus donos pelo CPF.
// ==========================================

db.petshop.aggregate([
    {
        $lookup: {
            from: "donos",
            localField: "cpfDono",
            foreignField: "cpf",
            as: "donoEncontrado"
        }
    }
])

// MACETE: relacionar duas coleções = $lookup


// ==========================================
// 2. $match - FILTRAR DOCUMENTOS
// Enunciado: Encontrar pessoas maiores de 18 anos.
// ==========================================

db.pessoas.aggregate([
    {
        $match: {
            idade: { $gt: 18 }
        }
    }
])

// MACETE: filtrar por condição = $match
// $gt maior | $gte maior ou igual
// $lt menor | $lte menor ou igual
// $eq igual | $ne diferente
// $in dentro de uma lista | $nin fora da lista


// ==========================================
// 3. $project - SELECIONAR CAMPOS
// Enunciado: Mostrar nome e cidade, sem o _id.
// ==========================================

db.pessoas.aggregate([
    {
        $match: {
            idade: { $gt: 18 }
        }
    },
    {
        $project: {
            nome: 1,
            cidade: 1,
            _id: 0
        }
    }
])

// MACETE: mostrar/ocultar campos = $project
// 1 mostra | 0 esconde


// ==========================================
// 4. $group + $project + $out
// Enunciado: Agrupar pessoas por cidade e estado,
// retirar o _id e salvar em teste.
// ==========================================

db.pessoas.aggregate([
    {
        $group: {
            _id: {
                nome: "$cidade",
                estado: "$estado"
            }
        }
    },
    {
        $project: {
            _id: 0,
            nome: "$_id.nome",
            estado: "$_id.estado"
        }
    },
    {
        $out: "teste"
    }
])

// MACETE: agrupar = $group
// Agrupar por mais de um campo = objeto dentro do _id
// Salvar substituindo a coleção = $out


// ==========================================
// 5. $addFields + $cond
// Enunciado: Criar situacao conforme a idade.
// ==========================================

db.pessoas.aggregate([
    {
        $addFields: {
            situacao: {
                $cond: {
                    if: { $gte: ["$idade", 18] },
                    then: "Maior de idade",
                    else: "Menor de idade"
                }
            }
        }
    }
])

// MACETE: criar campo = $addFields
// Condição SE/SENÃO = $cond


// ==========================================
// 6. $group + $sum + $max
// Enunciado: Agrupar por cidade, contar pessoas
// e encontrar a maior idade.
// ==========================================

db.pessoas.aggregate([
    {
        $group: {
            _id: "$cidade",
            quantidadePessoas: { $sum: 1 },
            maiorIdade: { $max: "$idade" }
        }
    }
])

// MACETE:
// $sum: 1 = contar documentos
// $sum: "$campo" = somar valores
// $max = maior | $min = menor
// $avg = média | $push = criar array
// $addToSet = valores únicos


// ==========================================
// 7. $group + $sort
// Enunciado: Agrupar multas por cidade,
// contar e encontrar a maior multa.
// Ordenar pela quantidade crescente.
// ==========================================

db.multas.aggregate([
    {
        $group: {
            _id: "$cidade",
            quantidadeMultas: { $sum: 1 },
            maximaMulta: { $max: "$valor" }
        }
    },
    {
        $sort: {
            quantidadeMultas: 1
        }
    }
])

// MACETE: ordenar = $sort
// 1 crescente | -1 decrescente
// Cada estágio deve ser separado na pipeline.


// ==========================================
// 8. $rand + $addFields + $sort + $limit
// Enunciado: Gerar número aleatório para cada
// pessoa, ordenar e mostrar somente 5.
// ==========================================

db.pessoas.aggregate([
    {
        $addFields: {
            aleatorio: {
                $rand: {}
            }
        }
    },
    {
        $sort: {
            aleatorio: 1
        }
    },
    {
        $limit: 5
    }
])

// MACETE:
// $rand = gera número aleatório
// $sort = ordena
// $limit = limita quantidade


// ==========================================
// 9. $sample
// Enunciado: Sortear 5 pessoas aleatoriamente.
// ==========================================

db.pessoas.aggregate([
    {
        $sample: {
            size: 5
        }
    }
])

// MACETE: sortear documentos = $sample
// DIFERENÇA: $rand gera número; $sample sorteia documentos.


// ==========================================
// 10. $sample + $sort + $merge
// Enunciado: Sortear 5 pessoas, ordenar pelo nome
// e salvar em outra coleção.
// ==========================================

db.pessoas.aggregate([
    {
        $sample: {
            size: 5
        }
    },
    {
        $sort: {
            nome: 1
        }
    },
    {
        $merge: {
            into: "pes_sorteados"
        }
    }
])

// MACETE: $merge grava/atualiza documentos.


// ==========================================
// 11. $merge - OPÇÕES
// ==========================================

db.pessoas.aggregate([
    {
        $merge: {
            into: "pessoas_backup",
            on: "_id",
            whenMatched: "merge",
            whenNotMatched: "insert"
        }
    }
])

// whenMatched = quando encontrou:
// "merge"       = mescla campos
// "replace"     = substitui documento
// "keepExisting" = mantém o antigo
// "fail"        = interrompe
// "pipeline"    = atualização personalizada

// whenNotMatched = quando não encontrou:
// "insert"  = insere
// "discard" = descarta
// "fail"    = interrompe

// DIFERENÇA:
// $out = substitui o conteúdo da coleção.
// $merge = insere ou atualiza documentos.
// Ambos ficam no final da pipeline.


// ==========================================
// RESUMÃO: COMO IDENTIFICAR NO ENUNCIADO
// ==========================================

// Relacionar coleções       -> $lookup
// Filtrar documentos        -> $match
// Mostrar campos            -> $project
// Agrupar                   -> $group
// Criar campo               -> $addFields
// Condição SE/SENÃO         -> $cond
// Contar                    -> $sum: 1
// Maior valor               -> $max
// Menor valor               -> $min
// Média                     -> $avg
// Ordenar                   -> $sort
// Limitar quantidade        -> $limit
// Gerar número aleatório    -> $rand
// Sortear documentos        -> $sample
// Separar array             -> $unwind
// Salvar substituindo       -> $out
// Inserir/atualizar         -> $merge