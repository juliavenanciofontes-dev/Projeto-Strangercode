
function percorrerEstrutura(no, callback) {

    if (!no || typeof no !== "object") {
        return;
    }


    // Percorrer listas de elementos.
    if (Array.isArray(no)) {

        for (const elemento of no) {

            percorrerEstrutura(elemento, callback);

        }

        return;

    }


    // Identificar nós da estrutura JavaScript.
    if (typeof no.type === "string") {

        callback(no);

    }


    // Percorrer os elementos internos do nó.
    for (const propriedade in no) {

        const valor = no[propriedade];

        if (
            valor &&
            typeof valor === "object"
        ) {

            percorrerEstrutura(valor, callback);

        }

    }

}



function identificarRecursos(estruturas) {

    const recursos = {

        funcaoComParametroEReturn: false,

        vetor: false,

        push: false,

        if: false,

        else: false,

        repeticao: false,

        acessoDOM: false,

        value: false,

        conversaoNumero: false,

        atualizacaoTela: false,

        eventoClique: false

    };


    for (const estrutura of estruturas) {

        percorrerEstrutura(estrutura, function(no) {


            // ----------------------------------
            // FUNÇÃO COM PARÂMETRO E RETURN
            // ----------------------------------

            if (
                no.type === "FunctionDeclaration" ||
                no.type === "FunctionExpression" ||
                no.type === "ArrowFunctionExpression"
            ) {

                if (no.params.length > 0) {

                    let possuiReturn = false;

                    percorrerEstrutura(
                        no.body,
                        function(interno) {

                            if (
                                interno.type === "ReturnStatement"
                            ) {

                                possuiReturn = true;

                            }

                        }
                    );

                    if (possuiReturn) {

                        recursos.funcaoComParametroEReturn = true;

                    }

                }

            }


            // ----------------------------------
            // VETORES
            // ----------------------------------

            if (no.type === "ArrayExpression") {

                recursos.vetor = true;

            }


            if (
                no.type === "NewExpression" &&
                no.callee.type === "Identifier" &&
                no.callee.name === "Array"
            ) {

                recursos.vetor = true;

            }


            // ----------------------------------
            // CONDICIONAIS
            // ----------------------------------

            if (no.type === "IfStatement") {

                recursos.if = true;

                if (no.alternate !== null) {

                    recursos.else = true;

                }

            }


            // ----------------------------------
            // LAÇOS DE REPETIÇÃO
            // ----------------------------------

            if (
                no.type === "ForStatement" ||
                no.type === "ForOfStatement" ||
                no.type === "ForInStatement" ||
                no.type === "WhileStatement" ||
                no.type === "DoWhileStatement"
            ) {

                recursos.repeticao = true;

            }


            // ----------------------------------
            // CHAMADAS DE MÉTODOS
            // ----------------------------------

            if (no.type === "CallExpression") {

                const chamada = no.callee;


                // Método push().
                if (
                    chamada.type === "MemberExpression" &&
                    (
                        chamada.computed
                            ? chamada.property.value
                            : chamada.property.name
                    ) === "push"
                ) {

                    recursos.push = true;

                }


                // Acesso ao DOM.
                if (
                    chamada.type === "MemberExpression" &&
                    chamada.object.type === "Identifier" &&
                    chamada.object.name === "document" &&
                    (
                        (
                            !chamada.computed &&
                            (
                                chamada.property.name === "getElementById" ||
                                chamada.property.name === "querySelector"
                            )
                        ) ||
                        (
                            chamada.computed &&
                            (
                                chamada.property.value === "getElementById" ||
                                chamada.property.value === "querySelector"
                            )
                        )
                    )
                ) {

                    recursos.acessoDOM = true;

                }


                // Evento de clique.
                if (
                    chamada &&
                    chamada.type === "MemberExpression" &&
                    (
                        chamada.computed
                            ? chamada.property.value
                            : chamada.property.name
                    ) === "addEventListener" &&
                    Array.isArray(no.arguments) &&
                    no.arguments[0] &&
                    no.arguments[0].type === "Literal" &&
                    no.arguments[0].value === "click"
                ) {

                    recursos.eventoClique = true;

                }


                // Conversão numérica.
                if (
                    chamada.type === "Identifier" &&
                    (
                        chamada.name === "Number" ||
                        chamada.name === "parseInt" ||
                        chamada.name === "parseFloat"
                    )
                ) {

                    recursos.conversaoNumero = true;

                }

            }


            // ----------------------------------
            // PROPRIEDADES DOS ELEMENTOS
            // ----------------------------------

            if (no.type === "MemberExpression") {

                const propriedade =
                    no.computed
                        ? no.property.value
                        : no.property.name;


                if (propriedade === "value") {

                    recursos.value = true;

                }


                if (
                    propriedade === "innerText" ||
                    propriedade === "innerHTML" ||
                    propriedade === "textContent"
                ) {

                    recursos.atualizacaoTela = true;

                }

            }

        });

    }


    return recursos;

}



function verificarElementosHTML(documento) {

    let erros = [];

    // Campo para informar a força do ataque.
    const campoForca =
        documento.getElementById("forcaAtaque");

    if (!campoForca) {

        erros.push(
            "Crie um campo de entrada com o ID forcaAtaque."
        );

    } else if (campoForca.tagName !== "INPUT") {

        erros.push(
            "O elemento forcaAtaque precisa ser um input."
        );

    }


    // Botão responsável pelos ataques.
    const botaoAtacar =
        documento.getElementById("btnAtacar");

    if (!botaoAtacar) {

        erros.push(
            "Crie um botão com o ID btnAtacar."
        );

    } else if (botaoAtacar.tagName !== "BUTTON") {

        erros.push(
            "O elemento btnAtacar precisa ser um button."
        );

    }


    // Elemento das mensagens da batalha.
    if (!documento.getElementById("resultado")) {

        erros.push(
            "Crie um elemento com o ID resultado para apresentar as mensagens da batalha."
        );

    }


    // Elemento que mostra a vida de Vecna.
    if (!documento.getElementById("vidaVecna")) {

        erros.push(
            "Crie um elemento com o ID vidaVecna para mostrar a vida de Vecna."
        );

    }


    // Elemento que apresenta o histórico.
    if (!documento.getElementById("historico")) {

        erros.push(
            "Crie um elemento com o ID historico para apresentar os danos dos ataques."
        );

    }


    return erros;

}


function verificarEventoBotao(documento, estruturas) {

    const botao =
        documento.getElementById("btnAtacar");

    if (
        botao &&
        botao.hasAttribute("onclick")
    ) {

        return true;

    }


    // Identificar variáveis que representam o botão.
    const variaveisBotao = new Set();


    function obterNomePropriedade(no) {

        if (!no || no.type !== "MemberExpression") {
            return null;
        }

        return no.computed
            ? no.property.value
            : no.property.name;

    }


    function selecionaBotao(no) {

        if (!no || no.type !== "CallExpression") {
            return false;
        }

        const chamada = no.callee;

        if (
            chamada.type !== "MemberExpression" ||
            chamada.object.type !== "Identifier" ||
            chamada.object.name !== "document"
        ) {

            return false;

        }

        const metodo =
            obterNomePropriedade(chamada);

        if (
            metodo === "getElementById" &&
            no.arguments[0] &&
            no.arguments[0].type === "Literal" &&
            no.arguments[0].value === "btnAtacar"
        ) {

            return true;

        }

        if (
            metodo === "querySelector" &&
            no.arguments[0] &&
            no.arguments[0].type === "Literal" &&
            no.arguments[0].value === "#btnAtacar"
        ) {

            return true;

        }

        return false;

    }


    // Encontrar variáveis que recebem o botão.
    for (const estrutura of estruturas) {

        percorrerEstrutura(estrutura, function(no) {

            if (
                no.type === "VariableDeclarator" &&
                no.id.type === "Identifier" &&
                selecionaBotao(no.init)
            ) {

                variaveisBotao.add(no.id.name);

            }

        });

    }


    // Verificar se o evento está associado ao botão.
    let possuiEvento = false;


    function objetoRepresentaBotao(objeto) {

        if (selecionaBotao(objeto)) {
            return true;
        }

        return (
            objeto &&
            objeto.type === "Identifier" &&
            variaveisBotao.has(objeto.name)
        );

    }


    for (const estrutura of estruturas) {

        percorrerEstrutura(estrutura, function(no) {


            // ----------------------------------
            // addEventListener("click", ...)
            // ----------------------------------

            if (
                no.type === "CallExpression" &&
                no.callee.type === "MemberExpression"
            ) {

                const metodo =
                    obterNomePropriedade(no.callee);

                const evento =
                    no.arguments[0];


                if (
                    metodo === "addEventListener" &&
                    evento &&
                    evento.type === "Literal" &&
                    evento.value === "click" &&
                    objetoRepresentaBotao(
                        no.callee.object
                    )
                ) {

                    possuiEvento = true;

                }

            }


            // ----------------------------------
            // onclick = ...
            // ----------------------------------

            if (
                no.type === "AssignmentExpression" &&
                no.left.type === "MemberExpression"
            ) {

                const propriedade =
                    obterNomePropriedade(no.left);


                if (
                    propriedade === "onclick" &&
                    objetoRepresentaBotao(
                        no.left.object
                    )
                ) {

                    possuiEvento = true;

                }

            }

        });

    }


    return possuiEvento;

}



function analisarFase7(codigo) {

    let erros = [];

    let estruturas = [];


    // =========================================
    // 1. ANALISAR O HTML
    // =========================================

    const documento = new DOMParser().parseFromString(
        codigo,
        "text/html"
    );


    erros.push(
        ...verificarElementosHTML(documento)
    );


    // =========================================
    // 2. EXTRAIR OS SCRIPTS
    // =========================================

    const scripts =
        Array.from(documento.querySelectorAll("script"))
            .filter(script => !script.src);


    if (scripts.length === 0) {

        erros.push(
            "Não foi encontrado nenhum código JavaScript. " +
            "Utilize uma tag <script> para escrever seu código."
        );

    }


    // =========================================
    // 3. ANALISAR A SINTAXE COM ACORN
    // =========================================

    let encontrouErroSintaxe = false;

    for (let i = 0; i < scripts.length; i++) {

        const conteudo = scripts[i].textContent;

        if (conteudo.trim() === "") {
            continue;
        }


        try {

            const estrutura = acorn.parse(conteudo, {
                ecmaVersion: "latest",
                sourceType: "script"
            });

            estruturas.push(estrutura);

        }

        catch (erro) {

            encontrouErroSintaxe = true;

            erros.push(
                "Erro de sintaxe no bloco de script " +
                (i + 1) + ": " + erro.message
            );

        }

    }


    // =========================================
    // 4. IDENTIFICAR RECURSOS JAVASCRIPT
    // =========================================

    if (
        estruturas.length > 0 &&
        !encontrouErroSintaxe
    ) {

        const recursos =
            identificarRecursos(estruturas);


        if (!recursos.funcaoComParametroEReturn) {

            erros.push(
                "Crie uma função com parâmetro e return para calcular o dano."
            );

        }


        if (!recursos.vetor) {

            erros.push(
                "Crie um vetor para armazenar os danos dos ataques."
            );

        }


        if (!recursos.push) {

            erros.push(
                "Registre os danos dos ataques no vetor."
            );

        }


        if (!recursos.if || !recursos.else) {

            erros.push(
                "Utilize if e else para verificar as situações da batalha."
            );

        }


        if (!recursos.repeticao) {

            erros.push(
                "Utilize um laço de repetição para percorrer o histórico."
            );

        }


        if (!recursos.acessoDOM) {

            erros.push(
                "Utilize document.getElementById() ou querySelector() para acessar elementos HTML."
            );

        }


        if (!recursos.value) {

            erros.push(
                "Utilize .value para capturar a força informada pelo jogador."
            );

        }


        if (!recursos.conversaoNumero) {

            erros.push(
                "Converta a força do ataque para um valor numérico."
            );

        }


        if (!recursos.atualizacaoTela) {

            erros.push(
                "Atualize os elementos da página para apresentar os resultados."
            );

        }


        // Verificar se o evento está associado
        // especificamente ao botão de ataque.

        const possuiEventoBotao =
            verificarEventoBotao(documento, estruturas);


        if (!possuiEventoBotao) {

            erros.push(
                "Configure um evento de clique no botão btnAtacar para realizar os ataques."
            );

        }

    }


    // =========================================
    // 5. RETORNAR RESULTADO
    // =========================================

    return {

        sucesso: erros.length === 0,

        documento: documento,

        estruturas: estruturas,

        erros: erros

    };

}


async function verificarComportamentoFase7(codigo) {

    let erros = [];


    // =========================================
    // 1. PREPARAR A EXECUÇÃO
    // =========================================

    if (typeof executarCodigo7 !== "function") {

        return {
            sucesso: false,
            erros: [
                "Não foi possível iniciar o ambiente de testes."
            ]
        };

    }


    try {

        executarCodigo7(codigo, true);

        await window.fase7Pronto;


        // =========================================
        // 2. CONSULTAR ESTADO INICIAL
        // =========================================

        let estado =
            await window.solicitarTesteFase7("consultar");


        function extrairVida(valor) {

            if (valor === null || valor === undefined) {
                return NaN;
            }

            const encontrado =
                String(valor).match(/-?\d+(?:[.,]\d+)?/);

            if (!encontrado) {
                return NaN;
            }

            return Number(
                encontrado[0].replace(",", ".")
            );

        }


        function historicoContemDano(historico, dano) {

            if (!historico) {
                return false;
            }

            const expressao = new RegExp(
                "(^|\\D)" + dano + "(\\D|$)"
            );

            return expressao.test(historico);

        }


        function registrarErro(mensagem) {

            erros.push(mensagem);

        }


        let vidaInicial = extrairVida(estado.vida);


        if (vidaInicial !== 100) {

            registrarErro(
                "A vida inicial de Vecna deve ser apresentada com 100 pontos."
            );

        }


        // =========================================
        // 3. TESTAR VALORES INVÁLIDOS
        // =========================================

        const valoresInvalidos = [
            "",
            "abc",
            0,
            -5
        ];


        for (const valor of valoresInvalidos) {

            const historicoAnterior =
                estado.historico;


            await window.solicitarTesteFase7(
                "atacar",
                valor
            );


            estado =
                await window.solicitarTesteFase7(
                    "consultar"
                );


            const vidaAtual =
                extrairVida(estado.vida);


            if (
                vidaAtual !== 100 ||
                estado.historico !== historicoAnterior
            ) {

                registrarErro(
                    "O sistema não está rejeitando corretamente valores vazios, inválidos, zero ou negativos."
                );

                break;

            }

        }


        // =========================================
        // 4. TESTAR PRIMEIRO ATAQUE
        // =========================================

        estado =
            await window.solicitarTesteFase7(
                "atacar",
                10
            );


        let vidaAtual =
            extrairVida(estado.vida);


        if (vidaAtual !== 80) {

            registrarErro(
                "O primeiro ataque não calculou corretamente o dano. Uma força 10 deve causar 20 pontos de dano."
            );

        }


        if (
            !historicoContemDano(
                estado.historico,
                20
            )
        ) {

            registrarErro(
                "O histórico não registrou corretamente o dano do primeiro ataque."
            );

        }


        // =========================================
        // 5. TESTAR SEGUNDO ATAQUE
        // =========================================

        estado =
            await window.solicitarTesteFase7(
                "atacar",
                15
            );


        vidaAtual =
            extrairVida(estado.vida);


        if (vidaAtual !== 50) {

            registrarErro(
                "O segundo ataque não atualizou corretamente a vida de Vecna."
            );

        }


        if (
            !historicoContemDano(
                estado.historico,
                20
            ) ||
            !historicoContemDano(
                estado.historico,
                30
            )
        ) {

            registrarErro(
                "O histórico não está armazenando corretamente os danos dos ataques."
            );

        }


        // =========================================
        // 6. TESTAR DERROTA DE VECNA
        // =========================================

        estado =
            await window.solicitarTesteFase7(
                "atacar",
                100
            );


        vidaAtual =
            extrairVida(estado.vida);


        if (vidaAtual !== 0) {

            registrarErro(
                "Vecna deveria chegar a zero pontos de vida após o ataque final."
            );

        }


        if (
            !/derrot|venceu|vit[oó]ria|portal|acabou/i.test(
                estado.resultado || ""
            )
        ) {

            registrarErro(
                "O sistema não apresentou uma mensagem indicando a derrota de Vecna."
            );

        }


        if (
            !historicoContemDano(
                estado.historico,
                200
            )
        ) {

            registrarErro(
                "O histórico não registrou corretamente o dano do ataque final."
            );

        }


        // =========================================
        // 7. TENTAR ATACAR APÓS A DERROTA
        // =========================================

        const historicoFinal =
            estado.historico;


        await window.solicitarTesteFase7(
            "atacar",
            10
        );


        const estadoFinal =
            await window.solicitarTesteFase7(
                "consultar"
            );


        if (
            extrairVida(estadoFinal.vida) !== 0 ||
            estadoFinal.historico !== historicoFinal
        ) {

            registrarErro(
                "O sistema permitiu alterações na batalha depois que Vecna foi derrotado."
            );

        }


    }

    catch (erro) {

        registrarErro(
            "Não foi possível concluir os testes da batalha. Verifique se o código está funcionando corretamente."
        );

        console.error(
            "Erro nos testes da fase 7:",
            erro
        );

    }


    // =========================================
    // 8. RETORNAR RESULTADO
    // =========================================

    return {

        sucesso: erros.length === 0,

        erros: erros

    };

}

