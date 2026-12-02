# README — Importar JSON e começar a prova

## 1. Entenda o arquivo

Abra `pessoas.json` no VS Code e confira o formato.

### Array JSON

```json
[
  { "nome": "Ana", "cidade": "Jaú", "idade": 20 },
  { "nome": "Bia", "cidade": "Bauru", "idade": 25 }
]
```

### JSON Lines / NDJSON

```json
{ "nome": "Ana", "cidade": "Jaú", "idade": 20 }
{ "nome": "Bia", "cidade": "Bauru", "idade": 25 }
```

Não confunda os dois formatos: array JSON costuma exigir `--jsonArray` no `mongoimport`; JSON Lines não.

## 2. Importar pelo MongoDB Compass (visual)

1. Abra o Compass e conecte em `mongodb://localhost:27017`.
2. Clique em **Create Database**.
3. Nome do banco: por exemplo `empresa_prova`.
4. Nome da coleção: por exemplo `tmp_pessoas`.
5. Abra a coleção e clique em **ADD DATA** → **Import JSON or CSV file**.
6. Escolha `pessoas.json`, selecione JSON e importe.
7. Confira os documentos na aba Documents.

## 3. Importar pelo terminal com mongoimport

Execute no PowerShell/CMD, não dentro do `mongosh`.

### Para array JSON

```powershell
mongoimport --uri="mongodb://localhost:27017" --db=empresa_prova --collection=tmp_pessoas --file="C:\\caminho\\pessoas.json" --jsonArray
```

### Para JSON Lines

```powershell
mongoimport --uri="mongodb://localhost:27017" --db=empresa_prova --collection=tmp_pessoas --file="C:\\caminho\\pessoas.json"
```

Se `mongoimport` não for reconhecido, instale/configure MongoDB Database Tools ou use o Compass.

## 4. Entrar no banco e conferir

No `mongosh`:

```javascript
use empresa_prova
show collections

// Ver alguns documentos
db.tmp_pessoas.find().limit(5)

// Ver estrutura e nomes reais dos campos
db.tmp_pessoas.findOne()

// Contar documentos
db.tmp_pessoas.countDocuments({})
```

**Faça `findOne()` antes de escrever o pipeline.** É assim que você descobre se o campo se chama `data_nasc`, `dataNascimento`, `nascimento` etc.

## 5. Criar uma coleção nova a partir da importada

No padrão do professor:

```javascript
db.tmp_pessoas.aggregate([
    { $project: {
        _id: 1,
        nome: 1,
        cidade: 1,
        estado: 1
    }},
    { $out: "pessoas" }
]);
```

A coleção `tmp_pessoas` é a origem. `pessoas` é a coleção criada. Confira:

```javascript
show collections
db.pessoas.find().limit(5)
db.pessoas.countDocuments({})
```

## 6. Se os campos forem diferentes

Se `findOne()` mostrar `data_nasc`, mas o exercício pedir `data_nascimento`:

```javascript
db.tmp_pessoas.aggregate([
    { $project: {
        _id: 0,
        nome: 1,
        data_nascimento: "$data_nasc"
    }},
    { $out: "pessoas" }
]);
```

Se o número for numérico e precisar entrar em um endereço:

```javascript
db.tmp_pessoas.aggregate([
    { $project: {
        endereco: {
            $concat: [
                "$rua", ", ",
                { $toString: "$numero" },
                " - ", "$cidade", "/", "$estado"
            ]
        }
    }},
    { $out: "pessoas_enderecos" }
]);
```

## 7. Checklist para a prova

- [ ] Importar o JSON para uma coleção temporária (`tmp_...`).
- [ ] Selecionar o banco (`use ...`).
- [ ] Ver coleções (`show collections`).
- [ ] Inspecionar um documento (`findOne()`).
- [ ] Conferir quantidade (`countDocuments({})`).
- [ ] Identificar os campos e os tipos.
- [ ] Escolher os estágios necessários.
- [ ] Testar o aggregate sem `$out`.
- [ ] Colocar `$out` por último se o exercício pedir salvar.
- [ ] Conferir a coleção gerada.

## 8. Cuidados

- Importar o mesmo arquivo duas vezes pode duplicar documentos.
- JSON precisa de aspas duplas e não aceita comentários.
- `findOne()` retornando `null` pode indicar banco ou coleção errados.
- Se `$lookup` não encontrar dados, confira os valores e tipos dos campos.
- `$out` grava na coleção de destino e pode substituir o conteúdo anterior. Não execute sobre uma coleção importante sem conferir o nome.
