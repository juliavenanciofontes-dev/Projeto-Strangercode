
function executarCodigo7(codigo, modoTeste = false) {

    const saida =
        document.getElementById("saida");


    if (!saida) {

        console.error(
            "Área de saída não encontrada."
        );

        return;

    }


    // =========================================
    // 1. PREPARAR O AMBIENTE
    // =========================================

    // Remover teste anterior.
    if (window.iframeTesteFase7) {

        window.iframeTesteFase7.remove();

        window.iframeTesteFase7 = null;

    }


    // Limpar a saída apenas na execução normal.
    if (!modoTeste) {

        saida.innerHTML = "";

    }


    const iframe =
        document.createElement("iframe");


    iframe.title =
        "Execução da batalha final";


    iframe.setAttribute(
        "sandbox",
        "allow-scripts"
    );


    // Configurar aparência conforme o modo.
    if (modoTeste) {

        iframe.style.position = "fixed";
        iframe.style.left = "-10000px";
        iframe.style.top = "0";
        iframe.style.width = "1px";
        iframe.style.height = "1px";
        iframe.style.opacity = "0";
        iframe.style.pointerEvents = "none";

    }

    else {

        iframe.style.width = "100%";
        iframe.style.minHeight = "350px";
        iframe.style.border = "none";
        iframe.style.background = "white";
        iframe.style.borderRadius = "8px";

    }


    // =========================================
    // 2. PREPARAR SISTEMA DE COMUNICAÇÃO
    // =========================================

    let identificador = 0;

    const respostasPendentes = new Map();


    window.fase7Pronto = new Promise(resolve => {

        window.resolverProntoFase7 = resolve;

    });


    // Receber mensagens do iframe.
    function receberMensagem(event) {

        if (event.source !== iframe.contentWindow) {
            return;
        }


        const dados = event.data;


        if (!dados || typeof dados !== "object") {
            return;
        }


        // Iframe pronto.
        if (dados.tipo === "fase7-pronto") {

            window.resolverProntoFase7(true);

            return;

        }


        // Resultado de um teste.
        if (dados.tipo === "fase7-resposta") {

            const resolver =
                respostasPendentes.get(dados.identificador);


            if (resolver) {

                respostasPendentes.delete(
                    dados.identificador
                );

                resolver(dados);

            }

        }

    }


    // Remover listener anterior.
    if (window.removerListenerFase7) {

        window.removerListenerFase7();

    }


    window.addEventListener(
        "message",
        receberMensagem
    );


    window.removerListenerFase7 = function() {

        window.removeEventListener(
            "message",
            receberMensagem
        );

    };


    // =========================================
    // 3. FUNÇÃO PARA ENVIAR TESTES
    // =========================================

    window.solicitarTesteFase7 = async function(
        acao,
        valor = null
    ) {

        const pronto =
            await window.fase7Pronto;


        if (!pronto) {

            throw new Error(
                "O ambiente da fase 7 não está pronto."
            );

        }


        const id = ++identificador;


        return new Promise((resolve, reject) => {

            const temporizador = setTimeout(() => {

                respostasPendentes.delete(id);

                reject(
                    new Error(
                        "O ambiente não respondeu ao teste."
                    )
                );

            }, 3000);


            respostasPendentes.set(id, function(resposta) {

                clearTimeout(temporizador);

                resolve(resposta);

            });


            iframe.contentWindow.postMessage(
                {
                    tipo: "fase7-teste",
                    identificador: id,
                    acao: acao,
                    valor: valor
                },
                "*"
            );

        });

    };


    // =========================================
    // 4. CÓDIGO AUXILIAR DO IFRAME
    // =========================================

    const codigoAuxiliar = `

        <script>

            window.addEventListener(
                "message",
                function(event) {

                    const dados = event.data;


                    if (
                        !dados ||
                        dados.tipo !== "fase7-teste"
                    ) {

                        return;

                    }


                    const campoForca =
                        document.getElementById("forcaAtaque");

                    const botaoAtacar =
                        document.getElementById("btnAtacar");


                    // Simular um ataque.
                    if (
                        dados.acao === "atacar" &&
                        campoForca &&
                        botaoAtacar
                    ) {

                        campoForca.value =
                            dados.valor;

                        botaoAtacar.click();

                    }


                    // Capturar o estado da batalha.
                    const vidaVecna =
                        document.getElementById("vidaVecna");

                    const resultado =
                        document.getElementById("resultado");

                    const historico =
                        document.getElementById("historico");


                    parent.postMessage(
                        {

                            tipo: "fase7-resposta",

                            identificador:
                                dados.identificador,

                            vida: vidaVecna
                                ? vidaVecna.innerText
                                : null,

                            resultado: resultado
                                ? resultado.innerText
                                : null,

                            historico: historico
                                ? historico.innerText
                                : null,

                            botaoDesabilitado:
                                botaoAtacar
                                    ? botaoAtacar.disabled
                                    : null

                        },
                        "*"
                    );

                }
            );


            // Avisar quando a página terminar de carregar.
            function avisarPronto() {

                parent.postMessage(
                    {
                        tipo: "fase7-pronto"
                    },
                    "*"
                );

            }


            if (document.readyState === "complete") {

                avisarPronto();

            }

            else {

                window.addEventListener(
                    "load",
                    avisarPronto,
                    { once: true }
                );

            }

        <\/script>

    `;


    // =========================================
    // 5. INSERIR CÓDIGO NO IFRAME
    // =========================================

    iframe.srcdoc =
        codigo + codigoAuxiliar;


    // =========================================
    // 6. DEFINIR ONDE O IFRAME SERÁ EXIBIDO
    // =========================================

    if (modoTeste) {

        document.body.appendChild(iframe);

        window.iframeTesteFase7 = iframe;

    }

    else {

        saida.appendChild(iframe);

        window.iframeFase7 = iframe;

    }


    return iframe;

}
