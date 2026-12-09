// Texto inicial do editor usado pelo botão "Recomeçar código".
const codigoInicial = document.getElementById("codigo").value;


// ============================================================
// STRANGER CODE - FASE 4
// ============================================================




// ============================================================
// MOSTRAR DICA
// ============================================================

function mostrarDica() {

    document
        .getElementById("dica")
        .classList.toggle("escondida");

}


// ============================================================
// MOSTRAR GABARITO
// ============================================================

function mostrarGabarito() {

    document
        .getElementById("gabarito")
        .classList.toggle("escondida");

}


// ============================================================
// RECOMEÇAR CÓDIGO
// ============================================================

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


// ============================================================
// RODAR CÓDIGO
// ============================================================

function rodarCodigo() {

    const codigo =
        document.getElementById("codigo").value;

    const saida =
        document.getElementById("saida");

    let resultado = "";

    const writeOriginal = document.write;
    const logOriginal = console.log;

    try {

        document.write = function(texto) {
            resultado += texto;
        };

        console.log = function(...dados) {
            resultado += dados.join(" ") + "<br>";
        };

        new Function(codigo)();

        saida.innerHTML =
            resultado || "Código executado sem saída.";

    } catch (erro) {

        saida.innerHTML =
            "Erro: " + erro.message;

    } finally {

        document.write = writeOriginal;
        console.log = logOriginal;

    }

}


// ============================================================
// VERIFICAR CÓDIGO
// ============================================================


// ============================================================
// VERIFICAR CÓDIGO
// ============================================================



async function verificarCodigo() {

    const codigo =
        document.getElementById("codigo").value;

    const mensagem =
        document.getElementById("mensagem");


    // --------------------------------------------------------
    // 1. VERIFICAR SE O CÓDIGO ESTÁ VAZIO
    // --------------------------------------------------------

    if (codigo.trim() === "") {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "<strong>✗ Ainda não!</strong>" +
            "<br><br>" +
            "Escreva o código da batalha antes de verificar.";

        return;

    }


    // --------------------------------------------------------
    // 2. ANALISAR A ESTRUTURA COM ACORN
    // --------------------------------------------------------

    const analise = analisarFase4(codigo);

    if (!analise.sucesso) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "<strong>✗ Ainda não!</strong>" +
            "<br><br>" +
            analise.erros.join("<br>");

        return;

    }


    // --------------------------------------------------------
    // 3. ADICIONAR TESTES AO CÓDIGO
    // --------------------------------------------------------

    const codigoComTestes =
        codigo +
        `

        document.write("|TESTE_DANO:" + dano);

        document.write("|TESTE_VIDA:" + vida);

        `;


    // --------------------------------------------------------
    // 4. EXECUTAR O CÓDIGO
    // --------------------------------------------------------

    const teste = await executarCodigo(codigoComTestes, []);

    if (!teste.sucesso) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "<strong>✗ Ainda não!</strong>" +
            "<br><br>" +
            "Não foi possível executar sua batalha. Verifique seu código.";

        return;

    }


    // --------------------------------------------------------
    // 5. CONFERIR O VALOR DO DANO
    // --------------------------------------------------------

    const danoEncontrado =
        teste.resultado.match(/\|TESTE_DANO:([^|]*)/);

    const danoCorreto =
        danoEncontrado &&
        Number(danoEncontrado[1]) === 20;


    // --------------------------------------------------------
    // 6. CONFERIR A VIDA FINAL
    // --------------------------------------------------------

    const vidaEncontrada =
        teste.resultado.match(/\|TESTE_VIDA:([^|]*)/);

    const vidaFinalCorreta =
        vidaEncontrada &&
        Number.isFinite(Number(vidaEncontrada[1])) &&
        Number(vidaEncontrada[1]) <= 0;


    // --------------------------------------------------------
    // 7. CONFERIR AS TRÊS MENSAGENS DOS ATAQUES
    // --------------------------------------------------------

    const mensagensEncontradas =
        teste.resultado.match(/Ataque realizado!/g) || [];

    const tresMensagensCorretas =
        mensagensEncontradas.length === 3;


    // --------------------------------------------------------
    // 8. VERIFICAR SE A BATALHA FOI CONCLUÍDA CORRETAMENTE
    // --------------------------------------------------------

    if (
        !danoCorreto ||
        !vidaFinalCorreta ||
        !tresMensagensCorretas
    ) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "<strong>✗ Ainda não!</strong>" +
            "<br><br>" +
            "A estrutura está correta, mas confira o valor do dano, o resultado da batalha e as três mensagens dos ataques.";

        return;

    }


    // --------------------------------------------------------
    // 9. MISSÃO CONCLUÍDA
    // --------------------------------------------------------

    mensagem.className = "mensagem sucesso";

    mensagem.innerHTML =
        "<strong>✓ MISSÃO CONCLUÍDA!</strong>" +
        "<br><br>" +
        "O Demogorgon foi derrotado!";

    concluirFase(4);

}
