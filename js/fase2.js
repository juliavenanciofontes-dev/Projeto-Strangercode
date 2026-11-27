// Texto inicial do editor usado pelo botão "Recomeçar código".
const codigoInicial = document.getElementById("codigo").value;




function mostrarDica() {

    document
        .getElementById("dica")
        .classList.toggle(
            "escondida"
        );

}


function mostrarGabarito() {

    document
        .getElementById("gabarito")
        .classList.toggle(
            "escondida"
        );

}


function recomecarCodigo() {

    document
        .getElementById("codigo")
        .value =
        codigoInicial;


    document
        .getElementById("saida")
        .innerHTML = "";


    document
        .getElementById("mensagem")
        .className =
        "mensagem escondida";

}


function rodarCodigo() {

    const codigo =
        document
            .getElementById("codigo")
            .value;


    const saida =
        document
            .getElementById("saida");


    let resultado = "";


    const writeOriginal =
        document.write;


    const logOriginal =
        console.log;


    try {

        document.write =
            function (texto) {

                resultado += texto;

            };


        console.log =
            function (...dados) {

                resultado +=
                    dados.join(" ") +
                    "<br>";

            };


        new Function(codigo)();


        saida.innerHTML =
            resultado ||
            "Código executado sem saída.";

    }

    catch (erro) {

        saida.innerHTML =
            "Erro: " +
            erro.message;

    }

    finally {

        document.write =
            writeOriginal;


        console.log =
            logOriginal;

    }

}




async function verificarCodigo() {

    const codigo = document
        .getElementById("codigo")
        .value;

    const mensagem = document
        .getElementById("mensagem");

    const validacao = analisarFase2(codigo);

    let erros = [...validacao.erros];

    if (validacao.sucesso) {

        const testeVitoria = await executarCodigo(
            codigo,
            ["1200"]
        );

        const testeDerrota = await executarCodigo(
            codigo,
            ["800"]
        );

        if (!testeVitoria.sucesso || !testeDerrota.sucesso) {

            erros.push("Não foi possível executar seu programa corretamente.");

        }

        if (
            testeVitoria.sucesso &&
            testeVitoria.resultado.trim() === ""
        ) {

            erros.push("Seu programa precisa apresentar uma mensagem de vitória.");

        }

        if (
            testeDerrota.sucesso &&
            testeDerrota.resultado.trim() === ""
        ) {

            erros.push("Seu programa precisa apresentar uma mensagem de derrota.");

        }

        if (testeVitoria.sucesso && testeDerrota.sucesso) {

            const normalizar = texto => texto
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "");

            const saidaVitoria = normalizar(testeVitoria.resultado);
            const saidaDerrota = normalizar(testeDerrota.resultado);

            const termosVitoria = [
                "venceu",
                "vitoria",
                "ganhou",
                "parabens",
                "conseguiu",
                "sucesso"
            ];

            const termosDerrota = [
                "perdeu",
                "derrota",
                "jogar novamente",
                "tente novamente",
                "tentar novamente",
                "nao conseguiu",
                "nao atingiu",
                "pontuacao insuficiente"
            ];

            const indicaVitoria = texto =>
                termosVitoria.some(termo => texto.includes(termo));

            const indicaDerrota = texto =>
                termosDerrota.some(termo => texto.includes(termo));

            if (!indicaVitoria(saidaVitoria)) {

                erros.push("Com 1.000 pontos ou mais, a mensagem deve indicar que o jogador venceu o desafio.");

            }

            if (!indicaDerrota(saidaDerrota)) {

                erros.push("Com menos de 1.000 pontos, a mensagem deve indicar que o jogador precisa tentar novamente.");

            }

        }

    }

    if (erros.length === 0) {

        mensagem.className = "mensagem sucesso";

        mensagem.innerHTML =
            "<strong>✓ MISSÃO CONCLUÍDA!</strong>" +
            "<br><br>" +
            "Você conseguiu vencer o desafio do fliperama!";

        concluirFase(2);

    } else {

        mensagem.className = "mensagem erro";

        mensagem.innerHTML = erros.join("<br>");

    }

}
