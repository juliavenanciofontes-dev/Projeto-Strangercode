
function analisarFase5(codigo) {

    let estrutura;

    try {

        estrutura = acorn.parse(codigo, {
            ecmaVersion: "latest"
        });

    } catch (erro) {

        return {
            sucesso: false,
            estrutura: null,
            erros: [
                "Seu código possui um erro de sintaxe."
            ]
        };

    }

    let erros = [];


    // ==================================================
    // VERIFICAR CRIAÇÃO DO VETOR MOCHILA
    // ==================================================

    let mochilaEncontrada = false;

    for (const comando of estrutura.body) {

        if (comando.type === "VariableDeclaration") {

            for (const declaracao of comando.declarations) {

                if (
                    declaracao.id.type === "Identifier" &&
                    declaracao.id.name === "mochila" &&
                    declaracao.init &&
                    declaracao.init.type === "ArrayExpression"
                ) {

                    mochilaEncontrada = true;

                }

            }

        }

    }

    if (!mochilaEncontrada) {

        erros.push(
            "Crie um vetor chamado mochila utilizando colchetes [ ]."
        );

    }


        // ==================================================
    // VERIFICAR ADIÇÃO DE ITEM COM PUSH()
    // ==================================================

    let pushEncontrado = false;

    function procurarPush(no) {

        if (!no || typeof no !== "object") {
            return;
        }

        if (
            no.type === "CallExpression" &&
            no.callee.type === "MemberExpression" &&
            no.callee.object.type === "Identifier" &&
            no.callee.object.name === "mochila" &&
            no.callee.property.type === "Identifier" &&
            no.callee.property.name === "push" &&
            no.arguments.length > 0
        ) {

            pushEncontrado = true;

        }

        for (const valor of Object.values(no)) {

            if (Array.isArray(valor)) {

                for (const item of valor) {
                    procurarPush(item);
                }

            } else if (valor && typeof valor === "object") {

                procurarPush(valor);

            }

        }

    }

    procurarPush(estrutura);

    if (!pushEncontrado) {

        erros.push(
            "Adicione um novo item ao vetor mochila utilizando push()."
        );

    }


    // ==================================================
    // VERIFICAR FOR E PERCURSO DO VETOR
    // ==================================================

    let forEncontrado = false;
    let percorreMochila = false;

    function procurarFor(no) {

        if (!no || typeof no !== "object") {
            return;
        }
        if (
            no.type === "ForOfStatement" &&
            no.right.type === "Identifier" &&
            no.right.name === "mochila"
        ) {

            forEncontrado = true;
            percorreMochila = true;

        }

        if (no.type === "ForStatement") {

            forEncontrado = true;

            const inicializador = no.init;
            const condicao = no.test;

            if (
                inicializador &&
                inicializador.type === "VariableDeclaration" &&
                condicao &&
                condicao.type === "BinaryExpression" &&
                condicao.operator === "<" &&
                condicao.right.type === "MemberExpression" &&
                condicao.right.object.type === "Identifier" &&
                condicao.right.object.name === "mochila" &&
                condicao.right.property.type === "Identifier" &&
                condicao.right.property.name === "length"
            ) {

                const variavel =
                    inicializador.declarations[0].id.name;

                if (
                    condicao.left.type === "Identifier" &&
                    condicao.left.name === variavel
                ) {

                    percorreMochila = true;

                }

            }

        }

        for (const valor of Object.values(no)) {

            if (Array.isArray(valor)) {

                for (const item of valor) {
                    procurarFor(item);
                }

            } else if (valor && typeof valor === "object") {

                procurarFor(valor);

            }

        }

    }

    procurarFor(estrutura);

    if (!forEncontrado) {

        erros.push(
            "Utilize uma estrutura de repetição for para percorrer os itens da mochila."
        );

    }

    else if (!percorreMochila) {

        erros.push(
            "Utilize o tamanho do vetor mochila como condição do for."
        );

    }

    // ==================================================
    // VERIFICAR ACESSO AOS ITENS DENTRO DO FOR
    // ==================================================

    let acessaItensNoFor = false;

    function possuiAcesso(no, variavel) {

        if (!no || typeof no !== "object") {
            return false;
        }

        if (
            no.type === "MemberExpression" &&
            no.object.type === "Identifier" &&
            no.object.name === "mochila" &&
            no.computed === true
        ) {

            return true;

        }

        if (
            no.type === "Identifier" &&
            no.name === variavel
        ) {

            return true;

        }

        for (const valor of Object.values(no)) {

            if (Array.isArray(valor)) {

                for (const item of valor) {

                    if (possuiAcesso(item, variavel)) {
                        return true;
                    }

                }

            } else if (valor && typeof valor === "object") {

                if (possuiAcesso(valor, variavel)) {
                    return true;
                }

            }

        }

        return false;

    }


    function procurarAcesso(no) {

        if (!no || typeof no !== "object") {
            return;
        }

        if (no.type === "ForStatement") {

            if (possuiAcesso(no.body, null)) {
                acessaItensNoFor = true;
            }

        }

        if (
            no.type === "ForOfStatement" &&
            no.right.type === "Identifier" &&
            no.right.name === "mochila"
        ) {

            let variavel = null;

            if (
                no.left.type === "VariableDeclaration" &&
                no.left.declarations[0].id.type === "Identifier"
            ) {

                variavel = no.left.declarations[0].id.name;

            } else if (no.left.type === "Identifier") {

                variavel = no.left.name;

            }

            if (
                variavel &&
                possuiAcesso(no.body, variavel)
            ) {

                acessaItensNoFor = true;

            }

        }

        for (const valor of Object.values(no)) {

            if (Array.isArray(valor)) {

                for (const item of valor) {
                    procurarAcesso(item);
                }

            } else if (valor && typeof valor === "object") {

                procurarAcesso(valor);

            }

        }

    }

    procurarAcesso(estrutura);

    if (!acessaItensNoFor) {

        erros.push(
            "Acesse os itens da mochila dentro da estrutura for."
        );

    }
    // ==================================================
    // VERIFICAR EXIBIÇÃO DOS ITENS DENTRO DO FOR
    // ==================================================

    let exibeItensNoFor = false;

    function possuiSaida(no) {

        if (!no || typeof no !== "object") {
            return false;
        }

        if (
            no.type === "CallExpression" &&
            no.callee.type === "MemberExpression"
        ) {

            const objeto = no.callee.object;
            const propriedade = no.callee.property;

            if (
                objeto.type === "Identifier" &&
                propriedade.type === "Identifier"
            ) {

                if (
                    (objeto.name === "document" &&
                    propriedade.name === "write") ||

                    (objeto.name === "console" &&
                    propriedade.name === "log")
                ) {

                    return true;

                }

            }

        }

        for (const valor of Object.values(no)) {

            if (Array.isArray(valor)) {

                for (const item of valor) {

                    if (possuiSaida(item)) {
                        return true;
                    }

                }

            } else if (valor && typeof valor === "object") {

                if (possuiSaida(valor)) {
                    return true;
                }

            }

        }

        return false;

    }


    function procurarSaida(no) {

        if (!no || typeof no !== "object") {
            return;
        }

        if (
            (no.type === "ForStatement" ||
            no.type === "ForOfStatement") &&
            possuiSaida(no.body)
        ) {

            exibeItensNoFor = true;

        }

        for (const valor of Object.values(no)) {

            if (Array.isArray(valor)) {

                for (const item of valor) {
                    procurarSaida(item);
                }

            } else if (valor && typeof valor === "object") {

                procurarSaida(valor);

            }

        }

    }

    procurarSaida(estrutura);

    if (!exibeItensNoFor) {

        erros.push(
            "Apresente os itens da mochila dentro da estrutura for."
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
