function analisarFase2(codigo) {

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

    let variaveisPontuacao = [];
    let variaveisDeclaradas = [];
    let possuiParseInt = false;
    let variaveisComParseInt = [];

    for (const comando of estrutura.body) {

        if (comando.type === "VariableDeclaration") {

            for (const declaracao of comando.declarations) {

                variaveisDeclaradas.push(declaracao.id.name);

                if (
                    declaracao.init &&
                    declaracao.init.type === "CallExpression"
                ) {

                    let inicializacao = declaracao.init;

                   if (inicializacao.callee.name === "parseInt") {

                        possuiParseInt = true;

                        variaveisComParseInt.push(
                            declaracao.id.name
                        );

                        inicializacao = inicializacao.arguments[0];

                    }

                    if (
                        inicializacao &&
                        inicializacao.type === "CallExpression" &&
                        inicializacao.callee.name === "prompt"
                    ) {

                        variaveisPontuacao.push(
                            declaracao.id.name
                        );

                    }

                }

            }

        }

    }

    let condicaoUsaPontuacaoInformada = false;
    let operadorCorreto = false;
    let valorCorreto = false;

    for (const comando of estrutura.body) {

        if (comando.type === "IfStatement") {

            const teste = comando.test;

            if (teste.type === "BinaryExpression") {

                if (
                    teste.left.type === "Identifier" &&
                    variaveisPontuacao.includes(teste.left.name)
                ) {

                    condicaoUsaPontuacaoInformada = true;

                }
                if (teste.operator === ">=") {

                    operadorCorreto = true;

                }

                if (
                    teste.right.type === "Literal" &&
                    teste.right.value === 1000
                ) {

                    valorCorreto = true;

                }

            }

        }

    }

        let possuiElse = false;

    for (const comando of estrutura.body) {

        if (
            comando.type === "IfStatement" &&
            comando.alternate !== null
        ) {

            possuiElse = true;

        }

    }

        let mensagemVitoria = false;
    let mensagemDerrota = false;

        function possuiDocumentWrite(bloco) {

        if (!bloco) {
            return false;
        }

        const comandos = bloco.type === "BlockStatement"
            ? bloco.body
            : [bloco];

        return comandos.some(comando => {

            if (comando.type !== "ExpressionStatement") {
                return false;
            }

            const expressao = comando.expression;

            return (
                expressao.type === "CallExpression" &&
                expressao.callee.type === "MemberExpression" &&
                expressao.callee.object.type === "Identifier" &&
                expressao.callee.object.name === "document" &&
                expressao.callee.property.name === "write"
            );

        });

    }

    for (const comando of estrutura.body) {

        if (comando.type === "IfStatement") {

            if (possuiDocumentWrite(comando.consequent)) {
                mensagemVitoria = true;
            }

            if (possuiDocumentWrite(comando.alternate)) {
                mensagemDerrota = true;
            }

        }

    }

       let erros = [];

    if (variaveisPontuacao.length === 0) {
        erros.push("Crie uma variável para armazenar a pontuação usando prompt().");
    }

    if (
        variaveisPontuacao.length > 0 &&
        !variaveisComParseInt.some(
            variavel => variaveisPontuacao.includes(variavel)
        )
    ) {

        erros.push("Utilize parseInt() para converter a pontuação informada em número.");

    }

    if (
        variaveisPontuacao.length > 0 &&
        !condicaoUsaPontuacaoInformada
    ) {

        erros.push("A condição deve verificar a pontuação informada pelo jogador por meio de prompt(), e não um valor definido manualmente.");

    }

    if (!operadorCorreto) {
        erros.push("Utilize o operador >= para verificar se o jogador alcançou pelo menos 1.000 pontos.");
    }

    if (!valorCorreto) {
        erros.push("O valor mínimo para vencer o desafio é 1.000 pontos.");
    }

    if (!possuiElse) {
        erros.push("Utilize else para tratar a situação em que o jogador não alcançou 1.000 pontos.");
    }

    if (!mensagemVitoria) {
        erros.push("Apresente uma mensagem de vitória dentro do if usando document.write().");
    }

    if (!mensagemDerrota) {
        erros.push("Apresente uma mensagem de derrota dentro do else usando document.write().");
    }

    return {
        sucesso: erros.length === 0,
        estrutura: estrutura,
        erros: erros
    };

}