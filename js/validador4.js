
function analisarFase4(codigo) {

    let estrutura;

    try {

        estrutura = acorn.parse(codigo, {
            ecmaVersion: "latest"
        });

    } catch (erro) {

        return {
            sucesso: false,
            erros: [
                "Seu código possui um erro de sintaxe."
            ]
        };

    }

    let erros = [];


    // ==================================================
    // FUNÇÕES AUXILIARES
    // ==================================================

    function percorrer(no, callback) {

        if (!no || typeof no !== "object") {
            return;
        }

        callback(no);

        for (const valor of Object.values(no)) {

            if (Array.isArray(valor)) {

                for (const item of valor) {
                    percorrer(item, callback);
                }

            } else if (valor && typeof valor === "object") {

                percorrer(valor, callback);

            }

        }

    }


    function ehIdentificador(no, nome) {

        return (
            no &&
            no.type === "Identifier" &&
            no.name === nome
        );

    }


    function possuiSaida(no) {

        let encontrada = false;

        percorrer(no, comando => {

            if (
                comando.type === "CallExpression" &&
                comando.callee.type === "MemberExpression" &&
                !comando.callee.computed &&
                (
                    (
                        ehIdentificador(comando.callee.object, "document") &&
                        comando.callee.property.name === "write"
                    ) ||
                    (
                        ehIdentificador(comando.callee.object, "console") &&
                        comando.callee.property.name === "log"
                    )
                )
            ) {

                encontrada = true;

            }

        });

        return encontrada;

    }


    function possuiVariavel(nome) {

        let encontrada = false;

        percorrer(estrutura, comando => {

            if (
                comando.type === "VariableDeclarator" &&
                ehIdentificador(comando.id, nome)
            ) {

                encontrada = true;

            }

        });

        return encontrada;

    }


    // ==================================================
    // VERIFICAR WHILE
    // ==================================================

    const whiles = estrutura.body.filter(
        comando => comando.type === "WhileStatement"
    );

    const whileEncontrado = whiles[0] || null;

    if (!whileEncontrado) {

        erros.push(
            "Utilize while para controlar a batalha."
        );

    }

    if (
        whileEncontrado &&
        (
            whileEncontrado.test.type !== "BinaryExpression" ||
            whileEncontrado.test.operator !== ">" ||
            !ehIdentificador(whileEncontrado.test.left, "vida") ||
            whileEncontrado.test.right.type !== "Literal" ||
            whileEncontrado.test.right.value !== 0
        )
    ) {

        erros.push(
            "A condição do while deve verificar se vida é maior que zero."
        );

    }


    // ==================================================
    // VERIFICAR REDUÇÃO DA VIDA
    // ==================================================

    function reduzVida(no) {

        let encontrada = false;

        percorrer(no, comando => {

            if (
                comando.type === "AssignmentExpression" &&
                ehIdentificador(comando.left, "vida")
            ) {

                // vida -= dano

                if (
                    comando.operator === "-=" &&
                    ehIdentificador(comando.right, "dano")
                ) {

                    encontrada = true;

                }

                // vida = vida - dano

                if (
                    comando.operator === "=" &&
                    comando.right.type === "BinaryExpression" &&
                    comando.right.operator === "-" &&
                    ehIdentificador(comando.right.left, "vida") &&
                    ehIdentificador(comando.right.right, "dano")
                ) {

                    encontrada = true;

                }

            }

        });

        return encontrada;

    }


    if (
        whileEncontrado &&
        !reduzVida(whileEncontrado.body)
    ) {

        erros.push(
            "Diminua a vida do inimigo utilizando o dano dentro do while."
        );

    }


    // ==================================================
    // VERIFICAR FOR
    // ==================================================

    const fors = estrutura.body.filter(
        comando => comando.type === "ForStatement"
    );

    const forEncontrado = fors[0] || null;

    if (!forEncontrado) {

        erros.push(
            "Utilize for para repetir os ataques."
        );

    }


    // ==================================================
    // VERIFICAR INCREMENTO DO CONTADOR
    // ==================================================

    function incrementoValido(comando, nomeContador) {

        const incremento = comando.update;

        if (!incremento) {
            return false;
        }


        // CASO 1: i++

        if (
            incremento.type === "UpdateExpression" &&
            incremento.operator === "++" &&
            ehIdentificador(incremento.argument, nomeContador)
        ) {

            return true;

        }


        // CASO 2: i += 1

        if (
            incremento.type === "AssignmentExpression" &&
            incremento.operator === "+=" &&
            ehIdentificador(incremento.left, nomeContador) &&
            incremento.right.type === "Literal" &&
            incremento.right.value === 1
        ) {

            return true;

        }


        // CASO 3: i = i + 1

        if (
            incremento.type === "AssignmentExpression" &&
            incremento.operator === "=" &&
            ehIdentificador(incremento.left, nomeContador) &&
            incremento.right.type === "BinaryExpression" &&
            incremento.right.operator === "+" &&
            ehIdentificador(incremento.right.left, nomeContador) &&
            incremento.right.right.type === "Literal" &&
            incremento.right.right.value === 1
        ) {

            return true;

        }

        return false;

    }


    // ==================================================
    // CONFERIR CONFIGURAÇÃO DO FOR
    // ==================================================

    if (forEncontrado) {

        const inicializacao = forEncontrado.init;
        const condicao = forEncontrado.test;

        let configuracaoValida = true;

        let nomeContador = null;


        if (
            !inicializacao ||
            inicializacao.type !== "VariableDeclaration" ||
            !inicializacao.declarations[0] ||
            !inicializacao.declarations[0].init ||
            !inicializacao.declarations[0].id ||
            inicializacao.declarations[0].id.type !== "Identifier" ||
            inicializacao.declarations[0].init.value !== 0
        ) {

            configuracaoValida = false;

        } else {

            nomeContador =
                inicializacao.declarations[0].id.name;

        }


        if (
            !condicao ||
            condicao.type !== "BinaryExpression" ||
            condicao.operator !== "<" ||
            condicao.right.type !== "Literal" ||
            condicao.right.value !== 3 ||
            !nomeContador ||
            !ehIdentificador(condicao.left, nomeContador)
        ) {

            configuracaoValida = false;

        }


        if (
            nomeContador &&
            !incrementoValido(forEncontrado, nomeContador)
        ) {

            configuracaoValida = false;

        }


        if (!configuracaoValida) {

            erros.push(
                "Configure o for para repetir os ataques três vezes."
            );

        }

    }


    // ==================================================
    // VERIFICAR FORMAS DE EXIBIR RESULTADOS
    // ==================================================

    if (!possuiSaida(estrutura)) {

        erros.push(
            "Utilize document.write() ou console.log() para apresentar os resultados da batalha."
        );

    }


    if (
        forEncontrado &&
        !possuiSaida(forEncontrado.body)
    ) {

        erros.push(
            "Utilize document.write() ou console.log() dentro do for para apresentar as mensagens dos ataques."
        );

    }


    if (
        whileEncontrado &&
        !possuiSaida(whileEncontrado.body)
    ) {

        erros.push(
            "Utilize document.write() ou console.log() dentro do while para apresentar a vida restante após cada ataque."
        );

    }


    // ==================================================
    // VERIFICAR VARIÁVEIS
    // ==================================================

    if (!possuiVariavel("vida")) {

        erros.push(
            "Crie uma variável chamada vida para representar a vida do inimigo."
        );

    }


    if (!possuiVariavel("dano")) {

        erros.push(
            "Crie uma variável chamada dano para representar o dano dos ataques."
        );

    }


    // ==================================================
    // RESULTADO DA ANÁLISE
    // ==================================================

    return {
        sucesso: erros.length === 0,
        estrutura: estrutura,
        erros: erros
    };

}
