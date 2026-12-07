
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


    let funcaoCalcularDano = null;

    for (const comando of estrutura.body) {

        if (
            comando.type === "FunctionDeclaration" &&
            comando.id.name === "calcularDano"
        ) {

            funcaoCalcularDano = comando;

        }

    }

    let erros = [];

    if (!funcaoCalcularDano) {

        erros.push(
            "Crie uma função chamada calcularDano."
        );

    }


    if (funcaoCalcularDano) {

        const parametros = funcaoCalcularDano.params;

        const possuiForca = parametros.some(
            parametro =>
                parametro.type === "Identifier" &&
                parametro.name === "forca"
        );

        const possuiMultiplicador = parametros.some(
            parametro =>
                parametro.type === "Identifier" &&
                parametro.name === "multiplicador"
        );

        if (!possuiForca) {

            erros.push(
                "A função deve receber um parâmetro chamado forca."
            );

        }

        if (!possuiMultiplicador) {

            erros.push(
                "A função deve receber um parâmetro chamado multiplicador."
            );

        }

        if (parametros.length !== 2) {

            erros.push(
                "A função deve receber exatamente dois parâmetros."
            );

        }

    }


    if (funcaoCalcularDano) {

        function possuiMultiplicacao(no) {

            if (!no || typeof no !== "object") {
                return false;
            }

            if (
                no.type === "BinaryExpression" &&
                no.operator === "*" &&
                no.left.type === "Identifier" &&
                no.right.type === "Identifier" &&
                (
                    (
                        no.left.name === "forca" &&
                        no.right.name === "multiplicador"
                    ) ||
                    (
                        no.left.name === "multiplicador" &&
                        no.right.name === "forca"
                    )
                )
            ) {

                return true;

            }

            return Object.values(no).some(valor => {

                if (Array.isArray(valor)) {

                    return valor.some(item =>
                        possuiMultiplicacao(item)
                    );

                }

                if (valor && typeof valor === "object") {

                    return possuiMultiplicacao(valor);

                }

                return false;

            });

        }

        const calculoCorreto = possuiMultiplicacao(
            funcaoCalcularDano.body
        );

        if (!calculoCorreto) {

            erros.push(
                "Calcule o dano multiplicando a força pelo multiplicador."
            );

        }

    }


    if (funcaoCalcularDano) {

        function possuiReturn(no) {

            if (!no || typeof no !== "object") {
                return false;
            }

            if (no.type === "ReturnStatement") {
                return true;
            }

            return Object.values(no).some(valor => {

                if (Array.isArray(valor)) {

                    return valor.some(item =>
                        possuiReturn(item)
                    );

                }

                if (valor && typeof valor === "object") {

                    return possuiReturn(valor);

                }

                return false;

            });

        }

        if (!possuiReturn(funcaoCalcularDano.body)) {

            erros.push(
                "Utilize return dentro da função calcularDano para devolver o resultado."
            );

        }

    }


    function possuiChamadaFuncao(no) {

        if (!no || typeof no !== "object") {
            return false;
        }

        if (
            no.type === "CallExpression" &&
            no.callee.type === "Identifier" &&
            no.callee.name === "calcularDano"
        ) {

            return true;

        }

        return Object.values(no).some(valor => {

            if (Array.isArray(valor)) {

                return valor.some(item =>
                    possuiChamadaFuncao(item)
                );

            }

            if (valor && typeof valor === "object") {

                return possuiChamadaFuncao(valor);

            }

            return false;

        });

    }

    const comandosForaDaFuncao = estrutura.body.filter(
        comando =>
            comando !== funcaoCalcularDano
    );

    const chamouFuncao = comandosForaDaFuncao.some(
        comando => possuiChamadaFuncao(comando)
    );

    if (!chamouFuncao) {

        erros.push(
            "Chame a função calcularDano para obter o resultado."
        );

    }


    function possuiExibicaoResultado(no) {

        if (!no || typeof no !== "object") {
            return false;
        }

        if (
            no.type === "CallExpression" &&
            no.callee.type === "MemberExpression" &&
            no.callee.object.type === "Identifier" &&
            no.callee.object.name === "document" &&
            no.callee.property.name === "write"
        ) {

            return true;

        }

        return Object.values(no).some(valor => {

            if (Array.isArray(valor)) {

                return valor.some(item =>
                    possuiExibicaoResultado(item)
                );

            }

            if (valor && typeof valor === "object") {

                return possuiExibicaoResultado(valor);

            }

            return false;

        });

    }

    const exibiuResultado = comandosForaDaFuncao.some(
        comando => possuiExibicaoResultado(comando)
    );

    if (!exibiuResultado) {

        erros.push(
            "Mostre o resultado da função usando document.write()."
        );

    }



    return {
        sucesso: erros.length === 0,
        estrutura: estrutura,
        funcao: funcaoCalcularDano,
        erros: erros
    };


}
