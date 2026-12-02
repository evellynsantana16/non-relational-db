# Kit MongoDB — Prova

Este ZIP está separado em duas pastas:

- `01_Exercicios_Completos`: exercícios resolvidos e comentados em cenários empresariais formais (RH, vendas, estoque, marketing, financeiro, logística e compras).
- `02_Guias_e_README`: catálogo de operadores e guia para importar JSON e iniciar o banco.

## Como estudar/usar
1. Abra primeiro `02_Guias_e_README/README_OPERADORES_MONGODB.md` para consultar o que cada operador faz.
2. Abra `README_IMPORTAR_JSON.md` para importar o arquivo fornecido na prova.
3. Escolha um exercício em `01_Exercicios_Completos`.
4. Leia o enunciado e tente identificar os estágios antes de olhar a resolução.
5. Ajuste nomes de coleções e campos de acordo com `db.colecao.findOne()`.

Os exemplos seguem o formato `db.colecao.aggregate([...])`, com comentários e `$out` no final quando é necessário salvar uma nova coleção, alinhado ao exemplo de transformação apresentado pelo professor.
