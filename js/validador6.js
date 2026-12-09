

function analisarFase6(codigo) {

    let estrutura;

    try {

        estrutura = acorn.parse(codigo, {
            ecmaVersion: "latest"
        });

    } catch (erro) {

        return {
            sucesso: false,
            estrutura: null,
            funcao: null,
            erros: [
                "Seu código possui um erro de sintaxe."
            ]
        };

    }

    let erros = [];

    let funcaoMudarLuz = null;


    // ==================================================
    // LOCALIZAR A FUNÇÃO MUDARLUZ
    // ==================================================

    for (const comando of estrutura.body) {

        if (
            comando.type === "FunctionDeclaration" &&
            comando.id &&
            comando.id.name === "mudarLuz"
        ) {

            funcaoMudarLuz = comando;

        }

        if (comando.type === "VariableDeclaration") {

            for (const declaracao of comando.declarations) {

                if (
                    declaracao.id.type === "Identifier" &&
                    declaracao.id.name === "mudarLuz" &&
                    (
                        declaracao.init?.type === "ArrowFunctionExpression" ||
                        declaracao.init?.type === "FunctionExpression"
                    )
                ) {

                    funcaoMudarLuz = declaracao.init;

                }

            }

        }

    }


    // ==================================================
    // VERIFICAR EXISTÊNCIA DA FUNÇÃO
    // ==================================================

    if (!funcaoMudarLuz) {

        erros.push(
            "Crie uma função chamada mudarLuz()."
        );

    }


    // ==================================================
    // VERIFICAR ACESSO À LÂMPADA
    // ==================================================

    if (!possuiAcessoLampada(estrutura)) {

        erros.push(
            "Acesse a lâmpada utilizando seu identificador."
        );

    }


    return {

        sucesso: erros.length === 0,
        estrutura: estrutura,
        funcao: funcaoMudarLuz,
        erros: erros

    };

}





function percorrerEstrutura(no, callback) {

    if (!no || typeof no !== "object") {
        return;
    }

    if (typeof no.type === "string") {

        callback(no);

    }

    for (const chave of Object.keys(no)) {

        const valor = no[chave];

        if (Array.isArray(valor)) {

            for (const item of valor) {

                percorrerEstrutura(item, callback);

            }

        } else if (
            valor &&
            typeof valor === "object"
        ) {

            percorrerEstrutura(valor, callback);

        }

    }

}



function possuiAcessoLampada(no) {

    let encontrou = false;

    percorrerEstrutura(no, comando => {

        if (comando.type !== "CallExpression") {
            return;
        }

        const chamada = comando.callee;

        if (chamada.type !== "MemberExpression") {
            return;
        }

        const metodo = chamada.computed
            ? chamada.property.value
            : chamada.property.name;

        const primeiroArgumento = comando.arguments[0];

        if (
            metodo === "getElementById" &&
            primeiroArgumento?.type === "Literal" &&
            primeiroArgumento.value === "lampada"
        ) {

            encontrou = true;

        }

        if (
            metodo === "querySelector" &&
            primeiroArgumento?.type === "Literal" &&
            primeiroArgumento.value === "#lampada"
        ) {

            encontrou = true;

        }

    });

    return encontrou;

}





function testarAlternanciaLuzes(codigo) {

    const lampadaTeste = {

        src: "../assents/lampada-apagada.png",

        setAttribute: function(nome, valor) {

            if (nome === "src") {
                this.src = valor;
            }

        },

        getAttribute: function(nome) {

            if (nome === "src") {
                return this.src;
            }

            return null;

        }

    };

    const documentoTeste = {

        getElementById: function(id) {

            return id === "lampada"
                ? lampadaTeste
                : null;

        },

        querySelector: function(seletor) {

            return seletor === "#lampada"
                ? lampadaTeste
                : null;

        }

    };

    const janelaTeste = {};

    try {

        const executar = new Function(
            "document",
            "window",

            codigo + `

                return typeof mudarLuz === "function"
                    ? mudarLuz
                    : (
                        typeof window.mudarLuz === "function"
                            ? window.mudarLuz
                            : null
                    );

            `
        );

        const mudarLuzAluno = executar(
            documentoTeste,
            janelaTeste
        );

        if (typeof mudarLuzAluno !== "function") {
            return false;
        }

        const imagemInicial = lampadaTeste.src;

        mudarLuzAluno();

        const primeiraImagem = lampadaTeste.src;

        mudarLuzAluno();

        const segundaImagem = lampadaTeste.src;

        return (
            primeiraImagem !== imagemInicial &&
            segundaImagem !== primeiraImagem &&
            segundaImagem === imagemInicial
        );

    } catch (erro) {

        return false;

    }

}
