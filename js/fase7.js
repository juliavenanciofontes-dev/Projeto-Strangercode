
// ==================================================
// TEXTO INICIAL DO EDITOR
// ==================================================

// Guarda a estrutura HTML original para o botão
// "Recomeçar código" conseguir restaurá-la.

const codigoInicial =
    document.getElementById("codigo").value;


// ==================================================
// MOSTRAR DICA
// ==================================================

function mostrarDica() {

    document
        .getElementById("dica")
        .classList.toggle("escondida");

}


// ==================================================
// MOSTRAR GABARITO
// ==================================================

function mostrarGabarito() {

    document
        .getElementById("gabarito")
        .classList.toggle("escondida");

}


// ==================================================
// RECOMEÇAR CÓDIGO
// ==================================================

function recomecarCodigo() {

    document
        .getElementById("codigo")
        .value = codigoInicial;


    document
        .getElementById("saida")
        .innerHTML = "";


    document
        .getElementById("mensagem")
        .className = "mensagem escondida";

}


// ==================================================
// RODAR CÓDIGO
// ==================================================

function rodarCodigo() {

    const codigo =
        document.getElementById("codigo").value;

    const saida =
        document.getElementById("saida");


    // Verificar se o editor está vazio.
    if (codigo.trim() === "") {

        saida.innerHTML =
            "Digite seu código antes de rodar!";

        return;

    }


    // Verificar se o executor foi carregado.
    if (typeof executarCodigo7 !== "function") {

        saida.innerHTML =
            "Erro: não foi possível carregar o executor da fase 7.";

        console.error(
            "A função executarCodigo7 não está disponível."
        );

        return;

    }


    // Executar diretamente o documento escrito pelo aluno.
    executarCodigo7(codigo);

}


// ==================================================
// VERIFICAR CÓDIGO
// ==================================================

async function verificarCodigo() {

    const codigo =
        document.getElementById("codigo").value;

    const mensagem =
        document.getElementById("mensagem");


    // =========================================
    // 1. VERIFICAR CÓDIGO VAZIO
    // =========================================

    if (codigo.trim() === "") {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "<strong>⚠ Código vazio!</strong><br><br>" +
            "Escreva seu HTML e JavaScript antes de verificar.";

        return;

    }


    // =========================================
    // 2. VERIFICAR DISPONIBILIDADE DO VALIDADOR
    // =========================================

    if (typeof analisarFase7 !== "function") {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "<strong>⚠ Erro na validação!</strong><br><br>" +
            "Não foi possível carregar o validador da fase 7.";

        console.error(
            "A função analisarFase7 não está disponível."
        );

        return;

    }


    // =========================================
    // 3. VALIDAR O DOCUMENTO
    // =========================================

    const resultado =
        analisarFase7(codigo);


    if (!resultado.sucesso) {

        mensagem.className = "mensagem erro";

        let listaErros = "";

        for (const erro of resultado.erros) {

            listaErros += "<li>" + erro + "</li>";

        }


        mensagem.innerHTML =
            "<strong>✗ Ainda não!</strong><br><br>" +
            "Encontramos alguns pontos que precisam ser corrigidos:" +
            "<ul>" + listaErros + "</ul>";

        return;

    }


    // =========================================
    // 4. VERIFICAR DISPONIBILIDADE DOS TESTES
    // =========================================

    if (
        typeof verificarComportamentoFase7 !== "function"
    ) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "<strong>⚠ Erro na validação!</strong><br><br>" +
            "Não foi possível carregar os testes de comportamento.";

        return;

    }


    // =========================================
    // 5. EXECUTAR TESTES DE COMPORTAMENTO
    // =========================================

    mensagem.className = "mensagem";

    mensagem.innerHTML =
        "<strong>⏳ Verificando batalha...</strong><br><br>" +
        "Analisando o funcionamento do seu sistema.";


    const comportamento =
        await verificarComportamentoFase7(codigo);


    if (!comportamento.sucesso) {

        mensagem.className = "mensagem erro";

        let listaErros = "";

        for (const erro of comportamento.erros) {

            listaErros += "<li>" + erro + "</li>";

        }


        mensagem.innerHTML =
            "<strong>✗ Ainda não!</strong><br><br>" +
            "A estrutura foi aprovada, mas encontramos problemas no funcionamento da batalha:" +
            "<ul>" + listaErros + "</ul>";

        return;

    }


    // =========================================
    // 6. MISSÃO CONCLUÍDA
    // =========================================

    mensagem.className = "mensagem sucesso";

    mensagem.innerHTML =
        "<strong>✓ MISSÃO CONCLUÍDA!</strong><br><br>" +
        "Vecna foi derrotado e o portal foi fechado!";

}
