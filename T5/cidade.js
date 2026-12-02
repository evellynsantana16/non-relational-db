//criação da coleção Cidade
db.pessoas.aggregate([
    
    {
        $group: {
            _id:{
            nome:"$cidade",
            estado:"$estado"
        } }
    },
    
    {
        $project: {
            _id: 0, nome:"$_id.nome", estado:"$_id.estado"
        }
    },

    { $out: "teste" }

    
]);


db.pessoas.aggregate([
    
    {
        $group: {
            _id:{
            endereco:"$endereco",
            numero:"$numero",
            cep:"$cep"
        } }
    },

    {
  $lookup: {
    from: "cidades",          // Coleção onde você vai buscar o dado
    localField: "_id.cidade", // Campo da coleção atual (que veio do $group)
    foreignField: "nome",     // Campo correspondente na coleção "cidades"
    as: "cidade_info"         // Nome do array que vai guardar o resultado
  }
},

{
  $unwind: "$cidade_info"
},
    
    {
        $project: {
            _id: 0, nome:"$_id.nome", estado:"$_id.estado"
        }
    },

    { $out: "teste" }

    
]);


/**
 * Gerando a coleção Enderecos
 * Campos exigidos: id_cidade, logradouro, numero, cep
 */
db.pessoas.aggregate([
  // 1. $group: Agrupa endereços únicos para evitar duplicatas.
  // Mantemos "cidade" dentro do _id para conseguir fazer a ligação no próximo estágio.
  {
    $group: {
      _id: {
        logradouro: "$endereco",
        numero: "$numero",
        cep: "$cep",
        cidade: "$cidade"
      }
    }
  },

  // 2. $lookup: Faz a junção (JOIN) com a coleção "cidades" já criada.
  // Compara o nome da cidade agrupada (_id.cidade) com o campo "nome" lá na coleção "cidades".
  {
    $lookup: {
      from: "cidades",          // Coleção onde vamos buscar
      localField: "_id.cidade", // Campo do documento atual (vindo do $group)
      foreignField: "nome",     // Campo correspondente na coleção "cidades"
      as: "cidade_encontrada"   // Nome do array que vai receber o documento da cidade
    }
  },

  // 3. $unwind: O $lookup sempre retorna um array (mesmo quando acha só 1 item).
  // O $unwind "desempacota" esse array, transformando-o em um objeto simples.
  {
    $unwind: "$cidade_encontrada"
  },

  // 4. $addFields: Cria o campo "id_cidade" extraindo apenas o _id de dentro do objeto da cidade.
  // (Mesma técnica que seu professor usou com "id_modelo: $modelo_aleatorio._id")
  {
    $addFields: {
      id_cidade: "$cidade_encontrada._id"
    }
  },

  // 5. $project: Limpa o documento para a saída final.
  // Oculta o _id composto antigo (_id: 0) e puxa os campos do endereço para a raiz.
  {
    $project: {
      _id: 0,
      id_cidade: 1,
      logradouro: "$_id.logradouro",
      numero: "$_id.numero",
      cep: "$_id.cep"
    }
  },

  // 6. $out: Salva o resultado definitivo na coleção "enderecos".
  {
    $out: "enderecos"
  }
]);

//clientes
db.pessoas.aggregate([
  {
    $group:{
    _id:{
      endereco:"$endereco",
      nome:"$nome",
      dataNascimento:"$data_nasc",
      sexo:"$sexo"


    }}
  },

  {
    $lookup: {
      from: "enderecos",          // Coleção onde vamos buscar
      localField: "_id.endereco", // Campo do documento atual (vindo do $group)
      foreignField: "logradouro",     // Campo correspondente na coleção "cidades"
      as: "endereco_cliente"   // Nome do array que vai receber o documento da cidade
    }
  },

  {$unwind:"$endereco_cliente"},

 { $addFields:{
id_endereco:"$endereco_cliente._id"
 }
  },

 { $project: {
  _id: 0,
  id_endereco: 1,
  nome: "$_id.nome",
  data_nascimento: "$_id.dataNascimento",
  sexo: "$_id.sexo"
}},


  {$out: "clientes"}
])



db.tmp_clientes.aggregate([
  {
    $project: {
      _id: 0,
      nome: 1,
      cidade: 1,
      sexo: 1
    }
  },
  {
    $out: "clientes"
  }
])



db.tpm.pets.aggregate([
{
  _id: ObjectId("..."),
  nome: "Thor",
  especie: "Cachorro",
  raca: "Golden Retriever",
  idade: 3,
  donoId: ObjectId("...")
}])


db.tpm.pets.aggregate([
{
 $group: {
  _id:{
    nome:"$nome",
    especie:"$especie",
    raca:"$raca",
    idade:"$idade",
    donoId:"$donoId"
  }
 }
},

{
  $lookup: {
    from: "clientes",
    localField: "_id.donoId",
    foreignField: "_id",
    as: "dono"
  }


},

{
  $unwind: "$dono"
},

{
  $project: {
    _id: 0,
    nome: "$_id.nome",
    especie: "$_id.especie",
    raca: "$_id.raca",
    idade: "$_id.idade",
    dono: "$dono.nome"
  }
},

{ $out: "pets"}

])



db.petshop.aggregate([
    {
        $lookup: {
            from: "donos",
            localField: "cpfDono",
            foreignField: "cpf",
            as: "dono"
        }
    },

  {$unwind: "$dono"},

  {
    $project:{
      nomePet: 1,
      especie: 1,
      "dono.nome" :1,
      "dono.celular":1
      //"nomeDoAs.nomeDoCampo": 1
    }
  }

]);
