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
            function(texto) {

                resultado += texto;

            };


        console.log =
            function(...dados) {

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

    const codigo =
        document
        .getElementById("codigo")
        .value;


    const analise =
        analisarFase3(codigo);


    const mensagem =
        document
        .getElementById("mensagem");


    // Verifica a estrutura do código.

    if (!analise.sucesso) {

        mensagem.className =
            "mensagem erro";

        mensagem.innerHTML =
            analise.erros.join("<br>");

        return;

    }


    // Acrescenta testes automáticos ao código do aluno.

    const codigoComTestes =
        codigo +
        `
        document.write(
            "|TESTE1:" +
            calcularDano(10, 2)
        );

        document.write(
            "|TESTE2:" +
            calcularDano(5, 3)
        );
        `;


    // Executa os testes.

    const teste =
        await executarCodigo(
            codigoComTestes,
            []
        );


    // Confere se os resultados estão corretos.

    if (
        !teste.sucesso ||
        !teste.resultado.includes("|TESTE1:20") ||
        !teste.resultado.includes("|TESTE2:15")
    ) {

        mensagem.className =
            "mensagem erro";

        mensagem.innerHTML =
            "A estrutura está correta, mas o resultado do cálculo está incorreto.";

        return;

    }


    // Conclui a missão.

    mensagem.className =
        "mensagem sucesso";

    mensagem.innerHTML =
        "<strong>✓ MISSÃO CONCLUÍDA!</strong>" +
        "<br><br>" +
        "O dano foi calculado! O Demogorgon recuou.";


    concluirFase(3);

}
