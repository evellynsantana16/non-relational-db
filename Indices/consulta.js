

db.socioszip.find(
    {
        nome_socio: {$regex: "Evellyn", $options: "i"}
    }).explain("executionStats")

//criar indice de texto
db.socioszip.createIndex({nome_socio: "text"})

db.socioszip.find({
    $text: {$search: "Evellyn"}
}).explain("executionStats")


