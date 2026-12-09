// Texto inicial do editor usado pelo botão "Recomeçar código".
const codigoInicial = document.getElementById("codigo").value;


function mostrarDica() {

    document
        .getElementById("dica")
        .classList.toggle("escondida");

}


function mostrarGabarito() {

    document
        .getElementById("gabarito")
        .classList.toggle("escondida");

}


function recomecarCodigo() {

    document.getElementById("codigo").value = codigoInicial;

    document.getElementById("saida").innerHTML = "";

    document.getElementById("mensagem").className = "mensagem escondida";

    document.getElementById("lampada").src =
        "../assents/lampada-apagada.png";

    window.mudarLuz = undefined;

}


function rodarCodigo() {

    const codigo = document.getElementById("codigo").value;
    const saida = document.getElementById("saida");

    try {

        const mudarLuzAluno = obterFuncaoMudarLuz(codigo);

        if (typeof mudarLuzAluno !== "function") {

            saida.innerHTML = "Crie uma função chamada mudarLuz().";
            return;

        }

        window.mudarLuz = mudarLuzAluno;

        saida.innerHTML = "Código executado! Clique no botão para testar as luzes.";

    } catch (erro) {

        saida.innerHTML = "Erro: " + erro.message;

    }

}


function testarLuzes() {

    const codigo = document.getElementById("codigo").value;
    const saida = document.getElementById("saida");

    try {

        const mudarLuzAluno = obterFuncaoMudarLuz(codigo);

        if (typeof mudarLuzAluno !== "function") {

            saida.innerHTML = "Crie uma função chamada mudarLuz().";
            return;

        }

        window.mudarLuz = mudarLuzAluno;

        mudarLuzAluno();

        saida.innerHTML = "Teste realizado! A lâmpada mudou de estado.";

    } catch (erro) {

        saida.innerHTML = "Erro: " + erro.message;

    }

}


function verificarCodigo() {

    const codigo =
        document.getElementById("codigo").value;

    const mensagem =
        document.getElementById("mensagem");


    // ==================================================
    // 1. ANALISAR A ESTRUTURA DO CÓDIGO
    // ==================================================

    const analise = analisarFase6(codigo);


    if (!analise.sucesso) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            analise.erros.join("<br>");

        return;

    }


    // ==================================================
    // 2. TESTAR A ALTERNÂNCIA DAS LUZES
    // ==================================================

    const resultadoTeste =
        testarAlternanciaLuzes(codigo);


    if (!resultadoTeste) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "A estrutura está correta, mas a lâmpada não está alternando corretamente entre acesa e apagada.";

        return;

    }


    // ==================================================
    // 3. MISSÃO CONCLUÍDA
    // ==================================================

    mensagem.className = "mensagem sucesso";

    mensagem.innerHTML =
        "<strong>✓ MISSÃO CONCLUÍDA!</strong><br><br>" +
        "As luzes responderam!";

    concluirFase(6);

}


function obterFuncaoMudarLuz(codigo) {

    const executar = new Function(
        "document",
        "window",

        codigo + `

            if (typeof mudarLuz === "function") {
                return mudarLuz;
            }

            if (typeof window.mudarLuz === "function") {
                return window.mudarLuz;
            }

            return null;

        `
    );

    return executar(document, window);

}
