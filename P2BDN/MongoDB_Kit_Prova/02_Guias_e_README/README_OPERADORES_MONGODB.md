# README — Catálogo de operadores MongoDB para a prova

Este guia reúne operadores usados nos exercícios e operadores complementares úteis. O foco principal é `aggregate()` no estilo dos exemplos do professor: estágios em objetos dentro de um array e `$out` no final quando o exercício pede uma coleção nova.

**Importante:** não existe uma lista pequena que represente literalmente todos os operadores do MongoDB. O MongoDB possui muitos operadores e alguns variam por versão. Este catálogo cobre os principais grupos usados em consultas, aggregation, expressões e atualizações.

## 1. Estágios de Aggregation

| Estágio | O que faz | Quando usar |
|---|---|---|
| `$match` | Filtra documentos | “somente”, “que tenham”, “maior que” |
| `$project` | Seleciona, remove, renomeia ou calcula campos | “mostrar apenas”, “criar campo”, “renomear” |
| `$group` | Agrupa documentos e calcula valores | “por cidade”, “total por categoria”, “média por setor” |
| `$sort` | Ordena documentos | “ordem crescente/decrescente”, “maiores/menores” |
| `$limit` | Limita a quantidade | “os 5 primeiros”, “top 10” |
| `$skip` | Pula documentos | paginação |
| `$unwind` | Desmembra um array em documentos | “separar telefones/itens/modelos” |
| `$lookup` | Consulta outra coleção e adiciona os resultados em um array | “relacionar com clientes/fornecedores” |
| `$out` | Grava o resultado em uma coleção | “criar/gerar uma coleção” |
| `$merge` | Mescla/grava resultados em uma coleção | atualização/mesclagem mais controlada |
| `$addFields` | Adiciona ou altera campos sem descartar os demais | “acrescentar campo calculado” |
| `$set` | Alias de `$addFields` em aggregation | mesmo uso |
| `$unset` | Remove campos | “não exibir/remover campo” |
| `$count` | Conta documentos que chegam ao estágio | total final |
| `$sample` | Seleciona amostra aleatória | “selecionar aleatoriamente N” |
| `$replaceRoot` | Substitui o documento pelo objeto indicado | reorganizar estrutura |
| `$replaceWith` | Substitui o documento pelo valor indicado | reorganizar estrutura |
| `$facet` | Executa vários subpipelines em paralelo | relatórios com múltiplas análises |
| `$bucket` | Agrupa valores em faixas definidas | faixas de idade/salário |
| `$bucketAuto` | Cria faixas automaticamente | distribuição por intervalos |
| `$sortByCount` | Agrupa por valor e ordena pela contagem | valores mais frequentes |
| `$unionWith` | Combina resultados de outra coleção | unir conjuntos |
| `$documents` | Fornece documentos diretamente ao pipeline | pipelines especiais |
| `$geoNear` | Consulta geoespacial por proximidade | coordenadas/localização |
| `$densify` | Preenche lacunas em sequências | séries temporais |
| `$fill` | Preenche valores ausentes em séries | dados temporais |
| `$setWindowFields` | Calcula sobre janelas de documentos | rankings acumulados/séries |
| `$redact` | Restringe conteúdo de documentos | filtragem por estrutura/segurança |
| `$graphLookup` | Faz busca recursiva entre documentos | hierarquias e relações em níveis |
| `$sort` | Ordena | atenção à direção 1 ou -1 |

## 2. Operadores de comparação (normalmente dentro de `$match`)

| Operador | Significado | Exemplo |
|---|---|---|
| `$eq` | igual | `{ salario: { $eq: 3000 } }` |
| `$ne` | diferente | `{ estado: { $ne: "SP" } }` |
| `$gt` | maior que | `{ idade: { $gt: 18 } }` |
| `$gte` | maior ou igual | `{ idade: { $gte: 18 } }` |
| `$lt` | menor que | `{ idade: { $lt: 60 } }` |
| `$lte` | menor ou igual | `{ idade: { $lte: 60 } }` |
| `$in` | valor está em uma lista | `{ cidade: { $in: ["Jaú","Bauru"] } }` |
| `$nin` | valor não está em uma lista | `{ cidade: { $nin: ["Jaú","Bauru"] } }` |

**Diferença que cai:** `$gt: 18` exclui 18; `$gte: 18` inclui 18.

## 3. Operadores lógicos

| Operador | Significado |
|---|---|
| `$and` | todas as condições devem ser verdadeiras |
| `$or` | pelo menos uma condição verdadeira |
| `$nor` | nenhuma das condições deve ser verdadeira |
| `$not` | inverte o resultado de uma expressão |

```javascript
db.funcionarios.aggregate([
    { $match: { $and: [
        { salario: { $gte: 3000 } },
        { departamento: "TI" }
    ]}}
]);

db.funcionarios.aggregate([
    { $match: { $or: [
        { cidade: "Jaú" },
        { cidade: "Bauru" }
    ]}}
]);
```

## 4. Operadores de consulta e arrays

| Operador | Função |
|---|---|
| `$exists` | verifica se o campo existe |
| `$type` | verifica o tipo BSON do campo |
| `$regex` | procura texto por padrão |
| `$all` | array contém todos os valores pedidos |
| `$elemMatch` | pelo menos um elemento do array satisfaz condições |
| `$size` | em filtro de consulta, verifica tamanho exato do array |

Exemplos:

```javascript
db.funcionarios.find({ telefone: { $exists: true } });

db.clientes.find({ interesses: { $all: ["Tecnologia", "Esportes"] } });

db.pedidos.find({
    itens: { $elemMatch: { quantidade: { $gte: 5 } } }
});

db.clientes.find({ interesses: { $size: 3 } });
```

## 5. Acumuladores do `$group`

| Operador | Função |
|---|---|
| `$sum` | soma valores; `$sum: 1` conta documentos |
| `$avg` | média |
| `$min` | menor valor |
| `$max` | maior valor |
| `$push` | cria array mantendo duplicatas |
| `$addToSet` | cria array sem duplicatas |
| `$first` | primeiro valor na ordem de entrada |
| `$last` | último valor na ordem de entrada |
| `$top` | elemento de maior ordenação (versões compatíveis) |
| `$bottom` | elemento de menor ordenação (versões compatíveis) |
| `$topN` | N elementos do topo (versões compatíveis) |
| `$bottomN` | N elementos da base (versões compatíveis) |
| `$firstN` | primeiros N valores |
| `$lastN` | últimos N valores |
| `$count` | conta documentos do grupo (versões compatíveis) |
| `$mergeObjects` | combina objetos |

Exemplo essencial:

```javascript
db.vendas.aggregate([
    { $group: {
        _id: "$departamento",
        quantidade: { $sum: 1 },
        total: { $sum: "$valor" },
        media: { $avg: "$valor" },
        maior: { $max: "$valor" },
        menor: { $min: "$valor" }
    }}
]);
```

## 6. Expressões aritméticas

| Operador | Função |
|---|---|
| `$add` | soma |
| `$subtract` | subtração |
| `$multiply` | multiplicação |
| `$divide` | divisão |
| `$mod` | resto da divisão |
| `$abs` | valor absoluto |
| `$ceil` | arredonda para cima |
| `$floor` | arredonda para baixo |
| `$round` | arredonda |
| `$trunc` | remove casas decimais |
| `$pow` | potência |
| `$sqrt` | raiz quadrada |
| `$exp` | exponencial |
| `$ln` | logaritmo natural |
| `$log` | logaritmo |
| `$log10` | logaritmo base 10 |

Exemplo:

```javascript
db.estoque.aggregate([
    { $project: {
        produto: 1,
        valor_total: { $multiply: ["$quantidade", "$preco_unitario"] }
    }}
]);
```

## 7. Expressões de texto

| Operador | Função |
|---|---|
| `$concat` | concatena strings |
| `$toString` | converte para string |
| `$toLower` | converte para minúsculas |
| `$toUpper` | converte para maiúsculas |
| `$trim` | remove espaços das extremidades |
| `$ltrim` | remove espaços à esquerda |
| `$rtrim` | remove espaços à direita |
| `$split` | divide texto em array |
| `$strLenCP` | tamanho em pontos de código |
| `$substrCP` | extrai trecho de texto |
| `$indexOfCP` | posição de trecho |
| `$replaceOne` | substitui primeira ocorrência |
| `$replaceAll` | substitui todas as ocorrências |

**Atenção:** `$concat` junta strings. Converta números com `$toString`.

```javascript
db.funcionarios.aggregate([
    { $project: {
        nome_completo: { $concat: ["$nome", " ", "$sobrenome"] },
        nome_maiusculo: { $toUpper: "$nome" }
    }}
]);
```

## 8. Conversão de tipos

| Operador | Converte para |
|---|---|
| `$toString` | string |
| `$toInt` | inteiro |
| `$toLong` | inteiro longo |
| `$toDouble` | decimal double |
| `$toDecimal` | decimal |
| `$toBool` | booleano |
| `$toDate` | data |
| `$toObjectId` | ObjectId |
| `$convert` | conversão configurável, com `onError` e `onNull` |

Exemplo:

```javascript
db.funcionarios.aggregate([
    { $project: {
        salario_texto: { $toString: "$salario" }
    }}
]);
```

## 9. Condicionais e valores nulos

| Operador | Função |
|---|---|
| `$cond` | se/então/senão |
| `$ifNull` | valor alternativo para null/ausente |
| `$switch` | múltiplos casos |
| `$isNumber` | verifica se é numérico |
| `$isArray` | verifica se é array |
| `$type` | retorna tipo BSON em expressão |
| `$toBool` | converte para booleano |

```javascript
db.funcionarios.aggregate([
    { $project: {
        nome: 1,
        faixa: {
            $cond: [
                { $gte: ["$salario", 5000] },
                "Salário alto",
                "Salário padrão"
            ]
        },
        cidade: { $ifNull: ["$cidade", "Não informada"] }
    }}
]);
```

## 10. Expressões de arrays

| Operador | Função |
|---|---|
| `$size` | tamanho de array |
| `$arrayElemAt` | elemento em uma posição |
| `$first` | primeiro elemento |
| `$last` | último elemento |
| `$slice` | recorta array |
| `$concatArrays` | concatena arrays |
| `$filter` | filtra elementos do array |
| `$map` | transforma cada elemento |
| `$reduce` | reduz array a um valor |
| `$in` | verifica se valor está no array (expressão) |
| `$indexOfArray` | posição de elemento |
| `$reverseArray` | inverte array |
| `$sortArray` | ordena array (versões compatíveis) |
| `$range` | cria sequência numérica |
| `$zip` | combina arrays por posição |
| `$setUnion` | união sem duplicatas |
| `$setIntersection` | interseção |
| `$setDifference` | diferença |
| `$setEquals` | compara conjuntos |

Exemplo:

```javascript
db.clientes.aggregate([
    { $project: {
        nome: 1,
        quantidade_interesses: { $size: "$interesses" },
        primeiro_interesse: { $arrayElemAt: ["$interesses", 0] }
    }}
]);
```

## 11. Expressões de data

| Operador | Função |
|---|---|
| `$year` | ano |
| `$month` | mês |
| `$dayOfMonth` | dia do mês |
| `$dayOfWeek` | dia da semana |
| `$dayOfYear` | dia do ano |
| `$hour` | hora |
| `$minute` | minuto |
| `$second` | segundo |
| `$dateToString` | formata data como texto |
| `$dateFromString` | converte texto para data |
| `$dateAdd` | adiciona intervalo |
| `$dateSubtract` | subtrai intervalo |
| `$dateDiff` | diferença entre datas |
| `$dateTrunc` | trunca data para unidade |
| `$isoWeek` | semana ISO |
| `$isoDayOfWeek` | dia da semana ISO |
| `$dateToParts` | divide data em partes |
| `$dateFromParts` | monta data por partes |

Exemplo:

```javascript
db.funcionarios.aggregate([
    { $project: {
        nome: 1,
        ano_admissao: { $year: "$data_admissao" }
    }}
]);
```

## 12. Operadores de atualização (não são estágios do aggregate)

| Operador | Função |
|---|---|
| `$set` | define/altera campo em update |
| `$unset` | remove campo |
| `$inc` | incrementa/decrementa |
| `$mul` | multiplica |
| `$min` | atualiza se novo valor for menor |
| `$max` | atualiza se novo valor for maior |
| `$rename` | renomeia campo |
| `$currentDate` | define data/hora atual |
| `$setOnInsert` | aplica apenas quando insere em upsert |
| `$push` | adiciona ao array, pode repetir |
| `$addToSet` | adiciona ao array sem duplicar |
| `$pop` | remove primeiro/último elemento |
| `$pull` | remove elementos por condição |
| `$pullAll` | remove valores listados |
| `$each` | modifica vários elementos em operações de array |
| `$position` | define posição de inserção com `$push` |
| `$slice` | limita tamanho do array atualizado |
| `$sort` | ordena array durante `$push` |

Exemplos:

```javascript
// Atualizar um funcionário
db.funcionarios.updateOne(
    { nome: "Ana" },
    { $set: { departamento: "Financeiro" } }
);

// Aumentar salário em 500
db.funcionarios.updateOne(
    { nome: "Ana" },
    { $inc: { salario: 500 } }
);

// Adicionar habilidade sem duplicar
db.funcionarios.updateOne(
    { nome: "Ana" },
    { $addToSet: { habilidades: "Excel" } }
);
```

## 13. Métodos comuns de coleção

| Método | Função |
|---|---|
| `find()` | consulta documentos |
| `findOne()` | retorna um documento |
| `aggregate()` | executa pipeline |
| `insertOne()` | insere um documento |
| `insertMany()` | insere vários |
| `updateOne()` | atualiza um documento |
| `updateMany()` | atualiza vários |
| `replaceOne()` | substitui documento |
| `deleteOne()` | exclui um |
| `deleteMany()` | exclui vários |
| `countDocuments()` | conta documentos |
| `distinct()` | valores distintos de um campo |
| `createIndex()` | cria índice |
| `drop()` | exclui coleção |

## 14. Pegadinhas clássicas

1. `$project: { nome: 1 }` mantém nome; `nome_novo: "$nome"` renomeia/copia.
2. `$project` não permite misturar inclusão e exclusão arbitrariamente; `_id: 0` é a exceção comum.
3. `$group` exige `_id`.
4. `$sum: 1` conta documentos; `$sum: "$valor"` soma valores.
5. `$lookup` cria um array no campo `as`; não cria a referência original.
6. `$unwind` separa array; use `"$nomeDoArray"`.
7. `localField` e `foreignField` precisam ter valores/tipos compatíveis.
8. `$concat` precisa de strings; use `$toString` para números.
9. `$sort: 1` crescente e `$sort: -1` decrescente.
10. `$out` deve ser o último estágio e pode substituir a coleção de destino.
11. `$match` antes de `$group` filtra documentos antes do agrupamento.
12. `$match` depois de `$group` filtra os grupos já calculados.
13. `$limit` antes de `$sort` não equivale a `$sort` antes de `$limit`.
14. `$gte` inclui o limite; `$gt` não inclui.
15. `find()` e `aggregate()` são métodos diferentes; `$match` é estágio de aggregation.
16. Operadores de update como `$inc` e `$push` não são estágios de aggregation.

## 15. Esqueleto universal no estilo do professor

```javascript
// Descrição do que o exercício pede
db.colecao_origem.aggregate([
    { $match: { campo: { $gte: valor } } },
    { $project: {
        _id: 0,
        campo1: 1,
        campo_novo: "$campo_antigo"
    }},
    { $out: "colecao_destino" }
]);
```

Não copie todos os estágios por padrão. Escolha somente os que o enunciado exige e a estrutura do documento justifica.
