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

    document
        .getElementById("codigo")
        .value = codigoInicial;


    document
        .getElementById("saida")
        .innerHTML = "";


    document
        .getElementById("mensagem")
        .className =
        "mensagem escondida";

}


async function rodarCodigo() {

    const codigo = document.getElementById("codigo").value;

    const saida = document.getElementById("saida");

    const resultado = await executarCodigo(codigo);

    if (resultado.sucesso) {

        saida.innerHTML =
            resultado.resultado || "Código executado sem saída.";

    } else {

        saida.innerHTML =
            "Erro: " + resultado.erro;

    }

}


async function verificarCodigo() {

    const codigo = document.getElementById("codigo").value;

    const mensagem = document.getElementById("mensagem");

    // --------------------------------------------------
    // 1. VERIFICAR A ESTRUTURA DO CÓDIGO
    // --------------------------------------------------

    const analise = analisarFase5(codigo);

    if (!analise.sucesso) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            analise.erros.join("<br>");

        return;

    }


    // --------------------------------------------------
    // 2. EXECUTAR O CÓDIGO COM UM TESTE ADICIONAL
    // --------------------------------------------------

    const codigoComTeste = codigo + `

        document.write(
            "|TESTE_MOCHILA:" + JSON.stringify(mochila)
        );

    `;

    const teste = await executarCodigo(codigoComTeste, []);


    if (!teste.sucesso) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "Seu código possui um erro durante a execução.";

        return;

    }


    // --------------------------------------------------
    // 3. VERIFICAR OS ITENS DA MOCHILA
    // --------------------------------------------------

    const resultado = teste.resultado;

    const marcador = "|TESTE_MOCHILA:";

    const posicao = resultado.lastIndexOf(marcador);

    if (posicao === -1) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "Não foi possível verificar os itens da mochila.";

        return;

    }

    const saidaAluno = resultado.substring(0, posicao);

    const dadosMochila = resultado.substring(
        posicao + marcador.length
    );

    let itens;

    try {

        itens = JSON.parse(dadosMochila);

    } catch (erro) {

        itens = null;

    }


    if (!Array.isArray(itens) || itens.length < 2) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "A mochila precisa conter os itens iniciais e o novo item adicionado.";

        return;

    }


    const todosExibidos = itens.every((item, indice) => {

    const textoItem = String(item);

    const quantidadeNaMochila = itens.filter(
        outroItem => String(outroItem) === textoItem
    ).length;

    const quantidadeNaSaida =
        saidaAluno.split(textoItem).length - 1;

    return quantidadeNaSaida >= quantidadeNaMochila;

});


    if (!todosExibidos) {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML =
            "Confira se todos os itens da mochila estão sendo apresentados.";

        return;

    }


    // --------------------------------------------------
    // 4. MISSÃO CONCLUÍDA
    // --------------------------------------------------

    mensagem.className = "mensagem sucesso";

    mensagem.innerHTML =
        "<strong>✓ MISSÃO CONCLUÍDA!</strong><br><br>" +
        "A mochila está pronta!";

    concluirFase(5);

}