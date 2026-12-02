/*
===============================================================================
GUIA MONGODB - PROVA | FATEC JAHU
Banco de Dados Não Relacional - Prof. Me. Tiago Antonio da Silva

ARQUIVO DE CONSULTA: exemplos independentes, comentados e organizados.
Não execute o arquivo inteiro de uma vez. Copie o bloco necessário,
substitua os nomes ilustrativos pelos nomes REAIS dos seus documentos.

TRABALHO V - modelo informado no enunciado:
clientes (id_endereco, nome, data de nascimento, sexo)
enderecos (id_cidade, logradouro, numero, cep)
cidades (nome, estado)
produtos (nome, valor unitário)
pedidos (id_cliente, data pedido, itens[])
itens[]: id do produto, valor unitário, quantidade comprada.

Observação: os nomes exatos e tipos dos campos dos JSONs devem ser conferidos.
Este guia reúne os operadores presentes no material de estudo e exemplos
complementares. Não é a lista de todos os operadores existentes no MongoDB.
===============================================================================
*/


// ============================================================================
// 0. ESTRUTURA BÁSICA E PIPELINE
// ============================================================================
/*
ESQUELETO:
db.nomeDaColecao.aggregate([
    { $estagio1: { ... } },
    { $estagio2: { ... } },
    { $estagio3: { ... } }
]);

PIPELINE = sequência de etapas. A saída de uma etapa entra na próxima.
Não existe uma ordem única para todo exercício: siga o enunciado.
*/
db.pets.aggregate([
    { $match: { especie: "Cachorro" } },
    { $sort: { idade: -1 } },
    { $limit: 5 }
]);


// ============================================================================
// 1. $MATCH - FILTRAR DOCUMENTOS
// ============================================================================
/*
ESQUELETO SIMPLES: { $match: { campo: valor } }
ESQUELETO COM COMPARAÇÃO: { $match: { campo: { $operador: valor } } }

$eq igual | $ne diferente | $gt maior | $gte maior/igual
$lt menor | $lte menor/igual | $in está na lista | $nin não está na lista
$and todas as condições | $or pelo menos uma | $not inverte | $nor nenhuma
$exists verifica existência | $type verifica tipo BSON
$regex padrão de texto | $size tamanho exato do array
$elemMatch condição dentro de array | $all contém todos os valores
*/

// Igualdade
db.pets.aggregate([{ $match: { especie: "Cachorro" } }]);

// Maior que
db.pets.aggregate([{ $match: { idade: { $gt: 3 } } }]);

// Maior ou igual
db.pets.aggregate([{ $match: { idade: { $gte: 3 } } }]);

// Menor que
db.pets.aggregate([{ $match: { idade: { $lt: 5 } } }]);

// Menor ou igual
db.atendimentos.aggregate([{ $match: { valor: { $lte: 100 } } }]);

// Diferente
db.pets.aggregate([{ $match: { especie: { $ne: "Gato" } } }]);

// Está em uma lista
db.pets.aggregate([{ $match: { especie: { $in: ["Cachorro", "Gato"] } } }]);

// Não está em uma lista
db.pets.aggregate([{ $match: { especie: { $nin: ["Peixe", "Ave"] } } }]);

// AND: todas as condições
db.pets.aggregate([
    { $match: { $and: [{ idade: { $gt: 2 } }, { especie: "Cachorro" }] } }
]);

// OR: pelo menos uma condição
db.clientes.aggregate([
    { $match: { $or: [{ cidade: "Jaú" }, { cidade: "Bauru" }] } }
]);

// Campo existe
db.pets.aggregate([{ $match: { raca: { $exists: true } } }]);

// Campo não existe
db.pets.aggregate([{ $match: { raca: { $exists: false } } }]);

// Regex: nomes que começam com A; i ignora maiúscula/minúscula
db.clientes.aggregate([
    { $match: { nome: { $regex: "^A", $options: "i" } } }
]);

// Tipo BSON
db.pets.aggregate([{ $match: { idade: { $type: "int" } } }]);

// Array com exatamente 3 elementos (operador de consulta)
db.pets.aggregate([{ $match: { caracteristicas: { $size: 3 } } }]);

// Um mesmo elemento do array precisa satisfazer as duas condições
db.pedidos.aggregate([
    {
        $match: {
            itens: {
                $elemMatch: {
                    quantidade: { $gte: 2 },
                    valor: { $gt: 10 }
                }
            }
        }
    }
]);

// Array contém todos os valores indicados
db.pets.aggregate([
    { $match: { caracteristicas: { $all: ["Brincalhão", "Carinhoso"] } } }
]);


// ============================================================================
// 2. $PROJECT - SELECIONAR, REMOVER, RENOMEAR E CRIAR CAMPOS
// ============================================================================
/*
ESQUELETO:
{
    $project: {
        campoQueQueroManter: 1,
        campoQueQueroRemover: 0,
        novoNome: "$campoOriginal",
        campoNovo: "valor"
    }
}
1 mantém; 0 remove. _id aparece por padrão; use _id: 0 para ocultar.
"$campo" acessa o valor de um campo.
"nomeDoAs.nomeDoCampo" acessa campo trazido por $lookup.
Não misture inclusão e exclusão no mesmo project, exceto _id.
*/

// Manter campos
db.pets.aggregate([{ $project: { nome: 1, idade: 1 } }]);

// Remover _id
db.pets.aggregate([{ $project: { _id: 0, nome: 1, especie: 1 } }]);

// Renomear campo
db.pessoas.aggregate([
    { $project: { nome: 1, data_nascimento: "$data_nasc" } }
]);

// Criar campo constante. $literal deixa explícito que é valor literal.
db.pessoas.aggregate([
    { $project: { nome: 1, tipo: { $literal: "Dono" } } }
]);

// Campos de outra coleção: se o lookup usou as: "dono"
db.pets.aggregate([
    { $lookup: { from: "clientes", localField: "donoId", foreignField: "_id", as: "dono" } },
    { $unwind: "$dono" },
    {
        $project: {
            _id: 0,
            nomePet: "$nome",
            nomeDono: "$dono.nome",
            celularDono: "$dono.celular"
        }
    }
]);

// Concatenar cidade e estado
db.pessoas.aggregate([
    { $project: { nome: 1, local: { $concat: ["$cidade", "/", "$estado"] } } }
]);

// Concatenar texto com número: converter o número com $toString
db.pessoas.aggregate([
    {
        $project: {
            endereco_completo: {
                $concat: ["$endereco", ", ", { $toString: "$numero" }]
            }
        }
    }
]);

// Texto em maiúsculas / minúsculas
db.clientes.aggregate([{ $project: { nome: { $toUpper: "$nome" } } }]);
db.clientes.aggregate([{ $project: { email: { $toLower: "$email" } } }]);

// Tamanho do array (expressão)
db.pets.aggregate([
    { $project: { nome: 1, total: { $size: "$caracteristicas" } } }
]);

// Elemento do array pela posição; índice começa em zero
db.pets.aggregate([
    { $project: { nome: 1, primeira: { $arrayElemAt: ["$caracteristicas", 0] } } }
]);

// Valor alternativo para campo nulo/ausente
db.pets.aggregate([
    { $project: { nome: 1, raca: { $ifNull: ["$raca", "Não informada"] } } }
]);


// ============================================================================
// 3. $GROUP - AGRUPAR E CALCULAR
// ============================================================================
/*
ESQUELETO:
{
    $group: {
        _id: "$campoAgrupador",
        resultado: { $sum: 1 }
    }
}
$group PRECISA de _id.
_id: "$cidade" agrupa por cidade.
_id: { cidade: "$cidade", estado: "$estado" } agrupa pela combinação.
_id: null coloca todos os documentos em um único grupo.
$sum: 1 conta documentos; $sum: "$valor" soma valores.
*/

// Quantidade por espécie
db.pets.aggregate([
    { $group: { _id: "$especie", quantidade: { $sum: 1 } } }
]);

// Quantidade por raça
db.pets.aggregate([
    { $group: { _id: "$raca", quantidade: { $sum: 1 } } }
]);

// Média de idade por espécie
db.pets.aggregate([
    { $group: { _id: "$especie", media_idade: { $avg: "$idade" } } }
]);

// Maior idade por espécie
db.pets.aggregate([
    { $group: { _id: "$especie", maior_idade: { $max: "$idade" } } }
]);

// Menor idade por espécie
db.pets.aggregate([
    { $group: { _id: "$especie", menor_idade: { $min: "$idade" } } }
]);

// Total arrecadado por serviço
db.atendimentos.aggregate([
    { $group: { _id: "$servico", total: { $sum: "$valor" } } }
]);

// Quantidade de atendimentos por pet
db.atendimentos.aggregate([
    { $group: { _id: "$petId", quantidade: { $sum: 1 } } }
]);

// $push cria array e aceita repetidos
db.pets.aggregate([
    { $group: { _id: "$especie", nomes: { $push: "$nome" } } }
]);

// $addToSet cria array sem duplicados
db.atendimentos.aggregate([
    { $group: { _id: null, servicos: { $addToSet: "$servico" } } }
]);

// Um único grupo com todos os pets
db.pets.aggregate([
    { $group: { _id: null, total_pets: { $sum: 1 }, media_idade: { $avg: "$idade" } } }
]);

// $first e $last: ordenar antes se a ordem tiver importância
db.atendimentos.aggregate([
    { $sort: { data: 1 } },
    {
        $group: {
            _id: "$petId",
            primeiro: { $first: "$data" },
            ultimo: { $last: "$data" }
        }
    }
]);

/*
ACUMULADORES:
$sum      soma; $sum: 1 conta documentos
$avg      média
$max      maior valor
$min      menor valor
$push     array que permite repetidos
$addToSet array sem duplicados
$first    primeiro valor da ordem de entrada
$last     último valor da ordem de entrada
*/


// ============================================================================
// 4. $SORT - ORDENAR
// ============================================================================
/*
ESQUELETO: { $sort: { campo: 1 } }
1 crescente (A-Z / menor para maior); -1 decrescente (Z-A / maior para menor).
*/
db.pets.aggregate([{ $sort: { idade: 1 } }]);   // crescente
db.pets.aggregate([{ $sort: { idade: -1 } }]);  // decrescente
db.atendimentos.aggregate([{ $sort: { valor: -1 } }]); // maior valor primeiro
db.pets.aggregate([{ $sort: { especie: 1, idade: -1 } }]); // mais de um campo


// ============================================================================
// 5. $LIMIT E $SKIP - LIMITAR E PULAR
// ============================================================================
/*
$limit mantém a quantidade indicada.
$skip pula a quantidade indicada.
Para ranking/top N, ordene ANTES de limitar.
*/
db.pets.aggregate([{ $limit: 5 }]);
db.pets.aggregate([{ $skip: 5 }]);

// Cinco pets mais velhos
db.pets.aggregate([
    { $sort: { idade: -1 } },
    { $limit: 5 }
]);

// Primeira página de cinco
db.pets.aggregate([
    { $sort: { nome: 1 } },
    { $skip: 0 },
    { $limit: 5 }
]);

// Segunda página de cinco
db.pets.aggregate([
    { $sort: { nome: 1 } },
    { $skip: 5 },
    { $limit: 5 }
]);


// ============================================================================
// 6. $UNWIND - DESMONTAR ARRAY
// ============================================================================
/*
ESQUELETO: { $unwind: "$nomeDoArray" }
Se array tem 3 elementos, normalmente gera 3 documentos.
O restante dos campos do documento é preservado.
*/

// Separar características
db.pets.aggregate([{ $unwind: "$caracteristicas" }]);

// Separar e renomear o campo
db.pets.aggregate([
    { $unwind: "$caracteristicas" },
    { $project: { _id: 0, nome: 1, caracteristica: "$caracteristicas" } }
]);

// Separar telefones
db.clientes.aggregate([
    { $unwind: "$telefones" },
    { $project: { nome: 1, telefone: "$telefones" } }
]);

// Separar itens do array pedidos.itens (modelo do Trabalho V)
db.pedidos.aggregate([
    { $unwind: "$itens" },
    {
        $project: {
            id_cliente: 1,
            id_produto: "$itens.id_produto",
            quantidade: "$itens.quantidade",
            valor_unitario: "$itens.valor_unitario"
        }
    }
]);

// Preservar documento quando array vazio, nulo ou ausente
db.pets.aggregate([
    {
        $unwind: {
            path: "$caracteristicas",
            preserveNullAndEmptyArrays: true
        }
    }
]);

// Guardar posição original do elemento
db.pets.aggregate([
    {
        $unwind: {
            path: "$caracteristicas",
            includeArrayIndex: "indice"
        }
    }
]);


// ============================================================================
// 7. $LOOKUP - RELACIONAR COLEÇÕES
// ============================================================================
/*
ESQUELETO:
{
    $lookup: {
        from: "colecaoExterna",
        localField: "campoDaColecaoAtual",
        foreignField: "campoDaColecaoExterna",
        as: "nomeDoAs"
    }
}
from = coleção consultada.
localField = campo da coleção em que o aggregate começou.
foreignField = campo da coleção indicada em from.
as = nome do novo campo (array).
O lookup traz o DOCUMENTO encontrado, não somente o campo de ligação.
Os valores precisam corresponder e ter tipos compatíveis.
O lookup não cria a referência; ela precisa estar armazenada.
*/

// Pets -> donos/clientes
db.pets.aggregate([
    {
        $lookup: {
            from: "clientes",
            localField: "donoId",
            foreignField: "_id",
            as: "dono"
        }
    }
]);

// Lookup + unwind
db.pets.aggregate([
    { $lookup: { from: "clientes", localField: "donoId", foreignField: "_id", as: "dono" } },
    { $unwind: "$dono" }
]);

// Mostrar campos dos dois lados
db.pets.aggregate([
    { $lookup: { from: "clientes", localField: "donoId", foreignField: "_id", as: "dono" } },
    { $unwind: "$dono" },
    {
        $project: {
            _id: 0,
            nomePet: "$nome",
            especie: 1,
            nomeDono: "$dono.nome",
            celularDono: "$dono.celular"
        }
    }
]);

// Inverter: começar em clientes e buscar pets
db.clientes.aggregate([
    { $lookup: { from: "pets", localField: "_id", foreignField: "donoId", as: "pets" } }
]);

// Atendimentos -> pets
db.atendimentos.aggregate([
    { $lookup: { from: "pets", localField: "petId", foreignField: "_id", as: "pet" } },
    { $unwind: "$pet" },
    { $project: { servico: 1, valor: 1, nome_pet: "$pet.nome" } }
]);

// Contar pets por dono e buscar nome do dono
db.pets.aggregate([
    { $group: { _id: "$donoId", quantidade_pets: { $sum: 1 } } },
    { $lookup: { from: "clientes", localField: "_id", foreignField: "_id", as: "dono" } },
    { $unwind: "$dono" },
    { $project: { _id: 0, nome_dono: "$dono.nome", quantidade_pets: 1 } }
]);

// Relacionar e ordenar pelo nome do dono
db.pets.aggregate([
    { $lookup: { from: "clientes", localField: "donoId", foreignField: "_id", as: "dono" } },
    { $unwind: "$dono" },
    { $sort: { "dono.nome": 1 } }
]);

// Preservar pets sem dono correspondente
db.pets.aggregate([
    { $lookup: { from: "clientes", localField: "donoId", foreignField: "_id", as: "dono" } },
    { $unwind: { path: "$dono", preserveNullAndEmptyArrays: true } }
]);

/*
REGRA DO CAMPO COM PONTO:
as: "dono"     -> "dono.nome", "dono.celular"
as: "meusPets" -> "meusPets.nomePet", "meusPets.especie"
Primeiro nome vem do as; segundo vem do campo dentro do documento encontrado.
*/


// ============================================================================
// 8. $OUT - SALVAR RESULTADO EM OUTRA COLEÇÃO
// ============================================================================
/*
ESQUELETO:
db.colecaoOrigem.aggregate([
    { ... },
    { $out: "colecaoDestino" }
]);
$out normalmente é o ÚLTIMO estágio.
Se a coleção destino já existir, $out substitui o conteúdo dela.
$project prepara os campos; $out grava o resultado.
*/
db.tmp_clientes.aggregate([
    { $project: { _id: 0, nome: 1, cidade: 1 } },
    { $out: "clientes" }
]);

db.pets.aggregate([
    { $match: { especie: "Cachorro" } },
    { $out: "somente_cachorros" }
]);

db.pets.aggregate([
    { $group: { _id: "$especie", quantidade: { $sum: 1 } } },
    { $out: "total_por_especie" }
]);

db.pets.aggregate([
    { $lookup: { from: "clientes", localField: "donoId", foreignField: "_id", as: "dono" } },
    { $unwind: "$dono" },
    { $project: { nome_pet: "$nome", nome_dono: "$dono.nome" } },
    { $out: "pets_com_donos" }
]);


// ============================================================================
// 9. $ADD FIELDS E $SET - ADICIONAR/ALTERAR CAMPO NO PIPELINE
// ============================================================================
/*
$addFields mantém os campos existentes e adiciona outros.
$set é outra forma de adicionar/alterar campo dentro do pipeline.
*/
db.pessoas.aggregate([{ $addFields: { tipo: "Dono" } }]);

db.pets.aggregate([
    { $addFields: { idadeMeses: { $multiply: ["$idade", 12] } } }
]);

db.pets.aggregate([{ $set: { ativo: true } }]);


// ============================================================================
// 10. $COUNT - CONTAR DOCUMENTOS
// ============================================================================
/* ESQUELETO: { $count: "nomeDoCampoTotal" } */
db.pets.aggregate([{ $count: "total_pets" }]);

db.pets.aggregate([
    { $match: { especie: "Cachorro" } },
    { $count: "total_cachorros" }
]);


// ============================================================================
// 11. $SAMPLE - ESCOLHER DOCUMENTOS ALEATORIAMENTE
// ============================================================================
/* ESQUELETO: { $sample: { size: quantidade } } */
db.pets.aggregate([{ $sample: { size: 5 } }]);


// ============================================================================
// 12. EXPRESSÕES DE TEXTO E CONVERSÃO
// ============================================================================
/*
$concat junta strings; $toString converte para texto.
$toInt inteiro; $toLong inteiro longo; $toDouble double; $toDecimal decimal.
$toDate data; $toBool booleano; $toObjectId ObjectId.
$toUpper maiúsculas; $toLower minúsculas.
$trim remove espaços nas extremidades; $ltrim esquerda; $rtrim direita.
$split divide texto em array.
$substr/$substrBytes extraem parte de texto (atenção a versão/codificação).
$replaceOne substitui primeira ocorrência; $replaceAll todas.
$literal trata valor como literal.
*/

// $concat
db.pessoas.aggregate([
    { $project: { local: { $concat: ["$cidade", "/", "$estado"] } } }
]);

// $toString antes de concatenar número
db.pessoas.aggregate([
    { $project: { endereco: { $concat: ["$logradouro", ", ", { $toString: "$numero" }] } } }
]);

// Conversões
db.pessoas.aggregate([{ $project: { idadeNumero: { $toInt: "$idadeTexto" } } }]);
db.produtos.aggregate([{ $project: { valorNumero: { $toDouble: "$valorTexto" } } }]);
db.pedidos.aggregate([{ $project: { dataConvertida: { $toDate: "$dataTexto" } } }]);
db.clientes.aggregate([{ $project: { idConvertido: { $toObjectId: "$id_endereco" } } }]);

// Transformações de texto
db.clientes.aggregate([{ $project: { nome: { $toUpper: "$nome" } } }]);
db.clientes.aggregate([{ $project: { email: { $toLower: "$email" } } }]);
db.clientes.aggregate([{ $project: { nome: { $trim: { input: "$nome" } } } }]);
db.clientes.aggregate([{ $project: { partes: { $split: ["$nomeCompleto", " "] } } }]);

// Substituir todas as ocorrências
db.clientes.aggregate([
    {
        $project: {
            telefoneLimpo: {
                $replaceAll: { input: "$telefone", find: "-", replacement: "" }
            }
        }
    }
]);


// ============================================================================
// 13. EXPRESSÕES PARA ARRAYS
// ============================================================================
/*
$size tamanho do array (expressão)
$arrayElemAt elemento pela posição
$concatArrays junta arrays
$filter filtra elementos do array
$map transforma elementos do array
$reduce reduz array a um único valor
$isArray verifica se o campo é array
$in verifica se valor está em array
$indexOfArray procura posição de um valor no array
*/

// $concatArrays
db.pets.aggregate([
    {
        $project: {
            todas: { $concatArrays: ["$caracteristicas", "$outrasCaracteristicas"] }
        }
    }
]);

// $filter: manter itens cujo valor unitário é maior que 100
db.pedidos.aggregate([
    {
        $project: {
            itensCaros: {
                $filter: {
                    input: "$itens",
                    as: "item",
                    cond: { $gt: ["$$item.valor_unitario", 100] }
                }
            }
        }
    }
]);

// $map: extrair o valor de cada item
db.pedidos.aggregate([
    {
        $project: {
            valores: {
                $map: {
                    input: "$itens",
                    as: "item",
                    in: "$$item.valor_unitario"
                }
            }
        }
    }
]);

// $reduce: somar valor unitário x quantidade de todos os itens
db.pedidos.aggregate([
    {
        $project: {
            totalPedido: {
                $reduce: {
                    input: "$itens",
                    initialValue: 0,
                    in: {
                        $add: [
                            "$$value",
                            { $multiply: ["$$this.valor_unitario", "$$this.quantidade"] }
                        ]
                    }
                }
            }
        }
    }
]);

// $isArray
db.pets.aggregate([
    { $project: { nome: 1, ehArray: { $isArray: "$caracteristicas" } } }
]);


// ============================================================================
// 14. EXPRESSÕES CONDICIONAIS
// ============================================================================
/*
$ifNull: fornece alternativa se valor for null/ausente.
$cond: condição ? resultadoSeVerdadeiro : resultadoSeFalso.
$switch: várias condições/branches.
*/

// $cond
db.pets.aggregate([
    {
        $project: {
            nome: 1,
            classificacao: {
                $cond: [
                    { $gte: ["$idade", 2] },
                    "Adulto",
                    "Filhote"
                ]
            }
        }
    }
]);

// $switch
db.pets.aggregate([
    {
        $project: {
            nome: 1,
            faixa: {
                $switch: {
                    branches: [
                        { case: { $lt: ["$idade", 1] }, then: "Filhote" },
                        { case: { $lt: ["$idade", 8] }, then: "Adulto" }
                    ],
                    default: "Idoso"
                }
            }
        }
    }
]);


// ============================================================================
// 15. EXPRESSÕES MATEMÁTICAS
// ============================================================================
/*
$add soma | $subtract subtrai | $multiply multiplica | $divide divide
$mod resto | $abs valor absoluto | $round arredonda
$ceil arredonda para cima | $floor arredonda para baixo | $trunc trunca
*/

// Soma
db.produtos.aggregate([{ $project: { valorComTaxa: { $add: ["$valor", 10] } } }]);

// Subtração
db.produtos.aggregate([{ $project: { desconto: { $subtract: ["$valor", 5] } } }]);

// Multiplicação: subtotal de item do pedido
db.pedidos.aggregate([
    { $unwind: "$itens" },
    {
        $project: {
            subtotal: { $multiply: ["$itens.valor_unitario", "$itens.quantidade"] }
        }
    }
]);

// Divisão
db.produtos.aggregate([{ $project: { metade: { $divide: ["$valor", 2] } } }]);

// Resto da divisão
db.pets.aggregate([{ $project: { resto: { $mod: ["$idade", 2] } } }]);

// Valor absoluto
db.produtos.aggregate([{ $project: { diferencaPositiva: { $abs: "$diferenca" } } }]);

// Arredondar para 2 casas
db.produtos.aggregate([{ $project: { valorArredondado: { $round: ["$valor", 2] } } }]);

// Arredondar para cima
db.produtos.aggregate([{ $project: { valorCima: { $ceil: "$valor" } } }]);

// Arredondar para baixo
db.produtos.aggregate([{ $project: { valorBaixo: { $floor: "$valor" } } }]);

// Truncar para 2 casas sem arredondar
db.produtos.aggregate([{ $project: { valorTruncado: { $trunc: ["$valor", 2] } } }]);

// Número aleatório entre 0 e 1
db.pets.aggregate([{ $project: { nome: 1, aleatorio: { $rand: {} } } }]);


// ============================================================================
// 16. EXPRESSÕES DE DATA
// ============================================================================
/*
$dateFromString converte texto em data. O format deve combinar com o texto.
$dateToString formata data como texto.
$year ano | $month mês | $dayOfMonth dia
$dayOfWeek dia da semana | $hour hora | $minute minuto | $second segundo
*/

// Converter string YYYY-MM-DD para data
db.pedidos.aggregate([
    {
        $project: {
            dataConvertida: {
                $dateFromString: {
                    dateString: "$dataTexto",
                    format: "%Y-%m-%d"
                }
            }
        }
    }
]);

// Formatar data como DD/MM/YYYY
db.pedidos.aggregate([
    {
        $project: {
            dataFormatada: {
                $dateToString: { format: "%d/%m/%Y", date: "$data" }
            }
        }
    }
]);

// Extrair ano, mês e dia
db.pedidos.aggregate([
    {
        $project: {
            ano: { $year: "$data" },
            mes: { $month: "$data" },
            dia: { $dayOfMonth: "$data" }
        }
    }
]);


// ============================================================================
// 17. CATÁLOGO DE OUTROS ESTÁGIOS DE AGGREGATION
// ============================================================================
/*
$unset       remove campos do resultado
$replaceRoot substitui documento por um objeto
$replaceWith outra forma de substituir documento raiz
$facet       executa subpipelines independentes
$bucket      agrupa valores em intervalos definidos
$bucketAuto  cria intervalos automaticamente
$sortByCount agrupa por expressão e ordena pela contagem
$unionWith   combina resultados de outra coleção
$merge       grava/mescla resultados em coleção de destino

Catálogo para consulta; priorize os estágios usados nos exercícios.
*/


// ============================================================================
// 18. OPERADORES DE ATUALIZAÇÃO - NÃO SÃO ESTÁGIOS DO AGGREGATE
// ============================================================================
/*
Usados em updateOne/updateMany:
$set define/atualiza campo
$unset remove campo
$inc incrementa/decrementa
$mul multiplica
$min/$max atualizam conforme comparação
$rename renomeia
$currentDate define data/hora atual
$push adiciona ao array (pode repetir)
$addToSet adiciona sem duplicar
$pull remove elemento por condição
$pop remove primeiro ou último elemento
*/

// $set
db.clientes.updateOne({ nome: "Ana" }, { $set: { cidade: "Jaú" } });

// $inc
db.pets.updateOne({ nome: "Thor" }, { $inc: { idade: 1 } });

// $unset
db.pets.updateOne({ nome: "Thor" }, { $unset: { observacao: "" } });

// $push
db.pets.updateOne({ nome: "Thor" }, { $push: { caracteristicas: "Brincalhão" } });

// $addToSet
db.pets.updateOne({ nome: "Thor" }, { $addToSet: { caracteristicas: "Carinhoso" } });

// $pull
db.pets.updateOne({ nome: "Thor" }, { $pull: { caracteristicas: "Agitado" } });


// ============================================================================
// 19. EXEMPLO DE CIDADES - GROUP COM _id COMPOSTO, PROJECT E OUT
// ============================================================================
/*
1. Agrupa pela combinação cidade + estado.
2. O grupo fica dentro de _id.
3. O project acessa $_id.nome e $_id.estado.
4. O out salva em cidades.
Ajuste nomes conforme o JSON de origem.
*/
db.tmp_pessoas.aggregate([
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
    { $out: "cidades" }
]);


// ============================================================================
// 20. EXEMPLO DE MARCAS E MODELOS - TRANSFORMAÇÃO DE ARRAY
// ============================================================================
/*
Selecionar _id e criar nome a partir de marca; salvar em marcas.
*/
db.tmp_marcas.aggregate([
    { $project: { _id: 1, nome: "$marca" } },
    { $out: "marcas" }
]);

/*
Separar cada elemento do array modelos.
id_marca recebe o _id original; nome recebe o modelo.
*/
db.tmp_marcas.aggregate([
    { $unwind: "$modelos" },
    {
        $project: {
            _id: 0,
            id_marca: "$_id",
            nome: "$modelos"
        }
    },
    { $out: "modelos" }
]);


// ============================================================================
// 21. TRABALHO V - LOJA (PROF. TIAGO): EXEMPLOS COM ITENS DE PEDIDO
// ============================================================================
/*
O enunciado descreve pedidos com id_cliente, data pedido e itens[].
Cada item tem id do produto, valor unitário e quantidade comprada.
Confirme os nomes exatos dos campos nos JSONs.
*/

// Separar os itens
db.pedidos.aggregate([
    { $unwind: "$itens" }
]);

// Calcular subtotal de cada item
db.pedidos.aggregate([
    { $unwind: "$itens" },
    {
        $project: {
            id_cliente: 1,
            id_produto: "$itens.id_produto",
            quantidade: "$itens.quantidade",
            subtotal: {
                $multiply: ["$itens.valor_unitario", "$itens.quantidade"]
            }
        }
    }
]);

// Calcular total de cada pedido sem separar os itens
db.pedidos.aggregate([
    {
        $project: {
            id_cliente: 1,
            total_pedido: {
                $reduce: {
                    input: "$itens",
                    initialValue: 0,
                    in: {
                        $add: [
                            "$$value",
                            {
                                $multiply: [
                                    "$$this.valor_unitario",
                                    "$$this.quantidade"
                                ]
                            }
                        ]
                    }
                }
            }
        }
    }
]);

/*
Exemplo de lookup pedidos -> clientes.
ATENÇÃO: o enunciado informa id_cliente, mas confira se o campo de destino
é _id ou um campo próprio. Não assuma sem conferir os documentos.
*/
db.pedidos.aggregate([
    {
        $lookup: {
            from: "clientes",
            localField: "id_cliente",
            foreignField: "_id",
            as: "cliente"
        }
    },
    { $unwind: "$cliente" },
    {
        $project: {
            data_pedido: 1,
            nome_cliente: "$cliente.nome"
        }
    }
]);

/*
Exemplo de cadeia clientes -> enderecos -> cidades.
Confira se os campos de referência correspondem aos _id e se os tipos
são iguais. Se forem diferentes, será necessário tratar/converter.
*/
db.clientes.aggregate([
    { $lookup: { from: "enderecos", localField: "id_endereco", foreignField: "_id", as: "endereco" } },
    { $unwind: "$endereco" },
    { $lookup: { from: "cidades", localField: "endereco.id_cidade", foreignField: "_id", as: "cidade" } },
    { $unwind: "$cidade" },
    {
        $project: {
            nome: 1,
            sexo: 1,
            logradouro: "$endereco.logradouro",
            numero: "$endereco.numero",
            cep: "$endereco.cep",
            cidade: "$cidade.nome",
            estado: "$cidade.estado"
        }
    }
]);


// ============================================================================
// 22. PIPELINE COMPLETO - EXEMPLO DE RACIOCÍNIO
// ============================================================================
/*
ENUNCIADO:
Mostrar os cinco donos com mais cachorros, nome do dono e quantidade.
Ordenar do maior para o menor e salvar.

1 $match filtra cachorro.
2 $group agrupa por dono e conta.
3 $lookup busca dados do dono.
4 $unwind transforma array em objeto.
5 $project escolhe campos.
6 $sort ordena quantidade decrescente.
7 $limit mantém cinco.
8 $out salva.
Coleções/campos são ilustrativos.
*/
db.pets.aggregate([
    { $match: { especie: "Cachorro" } },
    { $group: { _id: "$donoId", quantidade: { $sum: 1 } } },
    { $lookup: { from: "clientes", localField: "_id", foreignField: "_id", as: "dono" } },
    { $unwind: "$dono" },
    { $project: { _id: 0, nome_dono: "$dono.nome", quantidade: 1 } },
    { $sort: { quantidade: -1 } },
    { $limit: 5 },
    { $out: "ranking_donos_cachorros" }
]);


// ============================================================================
// 23. PEGADINHAS DE PROVA
// ============================================================================
/*
1. $match filtra; $group agrupa.
2. $project organiza; $out grava.
3. $lookup relaciona; $unwind separa o array.
4. $sum: 1 conta; $sum: "$valor" soma.
5. $push permite repetidos; $addToSet evita duplicados.
6. $sort: 1 crescente; $sort: -1 decrescente.
7. Para top N: $sort antes de $limit.
8. $group sempre precisa de _id (pode ser null).
9. localField é da coleção atual; foreignField é da coleção de from.
10. as: "dono" -> caminho "dono.nome".
11. $lookup retorna array; $unwind separa elementos.
12. $out normalmente é o último estágio.
13. $project: campo: 1 mantém; campo: 0 remove.
14. Renomear: novoNome: "$campoOriginal".
15. Concatenar número com texto: use $toString.
16. $first/$last dependem da ordem; ordene antes se necessário.
17. $size pode ser expressão (project) ou operador de consulta (match).
18. update operators não são estágios de aggregate.
19. Pipeline processa a saída de cada etapa na etapa seguinte.
20. Use nomes exatos e tipos compatíveis dos campos.
*/


// ============================================================================
// 24. MAPA DO ENUNCIADO -> OPERADOR
// ============================================================================
/*
Filtrar / somente / maior que / a partir de -> $match
Selecionar / mostrar / renomear campos -> $project
Adicionar / calcular novo campo -> $addFields ou $set
Agrupar por / quantidade por / total por -> $group
Contar documentos -> $sum: 1 ou $count
Somar valores -> $sum: "$campo"
Média -> $avg
Maior/menor valor -> $max / $min
Ordenar / ranking -> $sort
Top 5 / primeiros N -> $limit (geralmente após $sort)
Pular registros / página -> $skip
Cada elemento de array separado -> $unwind
Relacionar coleções / trazer dados de outra -> $lookup
Salvar em nova coleção -> $out
Aleatório -> $sample
Juntar textos -> $concat
Multiplicar / subtotal -> $multiply
Se / caso contrário -> $cond
Converter texto em data -> $dateFromString
*/


/*## `$merge` — Inserir ou atualizar documentos em outra coleção

O `$merge` salva o resultado de uma agregação em uma coleção de destino. Diferentemente do `$out`, ele permite definir o que acontece quando encontra documentos que já existem.

### Sintaxe

```javascript
{
    $merge: {
        into: "nome_colecao",
        on: "_id",
        whenMatched: "merge",
        whenNotMatched: "insert"
    }
}
```

### Parâmetros

- `into`: nome da coleção de destino.
- `on`: campo utilizado para identificar documentos correspondentes. Por padrão, é `_id`.
- `whenMatched`: define o comportamento quando o documento já existe.
- `whenNotMatched`: define o comportamento quando o documento não existe.

### `whenMatched` — Quando encontra um documento correspondente

| Opção | Comportamento |
|---|---|
| `"merge"` | Mescla os campos do documento novo com o existente. |
| `"replace"` | Substitui o documento existente pelo novo. |
| `"keepExisting"` | Mantém o documento existente sem alterações. |
| `"fail"` | Interrompe a operação. |
| `"pipeline"` | Executa uma pipeline personalizada para atualizar o documento existente. |

### `whenNotMatched` — Quando não encontra um documento correspondente

| Opção | Comportamento |
|---|---|
| `"insert"` | Insere o documento novo. |
| `"discard"` | Descarta o documento, sem inserir. |
| `"fail"` | Interrompe a operação. |

### Exemplo 1 — Sortear e salvar documentos

```javascript
db.pessoas.aggregate([
    {
        $sample: {
            size: 5
        }
    },
    {
        $merge: {
            into: "pes_sorteados"
        }
    }
])
```

Sorteia 5 pessoas e grava os documentos na coleção `pes_sorteados`.

### Exemplo 2 — Definindo o comportamento

```javascript
db.pessoas.aggregate([
    {
        $match: {
            sexo: "F"
        }
    },
    {
        $merge: {
            into: "mulheres",
            on: "_id",
            whenMatched: "merge",
            whenNotMatched: "insert"
        }
    }
])
```

- Se o documento já existir, mescla os campos.
- Se não existir, insere o documento.

### Exemplo 3 — Substituir documentos existentes

```javascript
db.pessoas.aggregate([
    {
        $merge: {
            into: "pessoas_backup",
            whenMatched: "replace",
            whenNotMatched: "insert"
        }
    }
])
```

Substitui documentos correspondentes e insere os que ainda não existem.

---

## Diferença entre `$merge` e `$out`

| `$out` | `$merge` |
|---|---|
| Substitui o conteúdo da coleção de destino. | Insere ou atualiza documentos. |
| Não possui `whenMatched`. | Possui `whenMatched`. |
| Não possui `whenNotMatched`. | Possui `whenNotMatched`. |
| Cria uma coleção com o resultado da agregação. | Permite combinar o resultado com documentos existentes. |

### Macete para a prova

- `$out`: substituir a coleção pelo resultado.
- `$merge`: inserir ou atualizar documentos.
- `whenMatched`: o que fazer se encontrou?
- `whenNotMatched`: o que fazer se não encontrou?

//Importante: `$merge` e `$out` devem ser os últimos estágios da agregação. O `$merge` não apaga automaticamente os documentos que não aparecem no resultado da pipeline.*/
