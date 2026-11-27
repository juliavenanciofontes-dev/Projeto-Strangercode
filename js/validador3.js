
function analisarFase3(codigo) {

    let estrutura;

    try {

        estrutura = acorn.parse(codigo, {
            ecmaVersion: "latest"
        });

    } catch (erro) {

        return {
            sucesso: false,
            erros: ["Seu código possui um erro de sintaxe."]
        };

    }

}
