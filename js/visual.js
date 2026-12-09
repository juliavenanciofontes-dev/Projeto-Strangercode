// =========================================================
// STRANGER CODE — EFEITOS VISUAIS E NAVEGAÇÃO
// Este arquivo cuida apenas da aparência e da navegação.
// Ele NÃO altera, substitui ou chama os validadores e não
// muda nenhum critério de aprovação das fases.
// =========================================================
(function () {
    "use strict";

    const TOTAL_FASES = 7;
    const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Lê o progresso salvo (somente leitura, mesma chave usada pelo jogo).
    function lerConcluidas() {
        let salvo = {};
        try {
            salvo = JSON.parse(localStorage.getItem("strangerCode") || "null") || {};
        } catch (erro) {
            salvo = {};
        }
        const concluidas = [];
        for (let i = 1; i <= TOTAL_FASES; i++) {
            if (salvo["fase" + i] === true) concluidas.push(i);
        }
        return concluidas;
    }

    // ---------- 1. Animação de entrada ao rolar a página ----------
    function prepararRevelacao() {
        const elementos = document.querySelectorAll(".revelar");
        if (!("IntersectionObserver" in window) || reduzirMovimento) {
            elementos.forEach(el => el.classList.add("visivel"));
            return;
        }
        const observador = new IntersectionObserver(entradas => {
            entradas.forEach(entrada => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add("visivel");
                    observador.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.12 });
        elementos.forEach(el => observador.observe(el));
    }

    // ---------- 2. Muro de letras da Joyce (página inicial) ----------
    function prepararMuro() {
        const muro = document.getElementById("muro");
        if (!muro) return;

        const linhas = ["ABCDEFGH", "IJKLMNOPQ", "RSTUVWXYZ"];
        const cores = ["var(--vermelho)", "var(--ambar)", "var(--texto)"];
        const mapaLetras = {};

        linhas.forEach(linha => {
            const div = document.createElement("div");
            div.className = "muro-linha";
            linha.split("").forEach((letra, indice) => {
                const item = document.createElement("span");
                item.className = "letra";
                item.style.setProperty("--cor-lampada", cores[(letra.charCodeAt(0) + indice) % cores.length]);
                item.innerHTML = '<span class="lampada"></span>' + letra;
                div.appendChild(item);
                mapaLetras[letra] = item;
            });
            muro.appendChild(div);
        });

        const palavras = ["CODE", "CORRA", "SALVE HAWKINS"];
        const legenda = document.getElementById("muroLegenda");

        if (reduzirMovimento) {
            "CODE".split("").forEach(l => mapaLetras[l].classList.add("acesa"));
            return;
        }

        let palavraAtual = 0;
        const esperar = ms => new Promise(r => setTimeout(r, ms));

        async function soletrar() {
            const palavra = palavras[palavraAtual % palavras.length];
            for (const letra of palavra) {
                if (letra === " ") {
                    await esperar(500);
                    continue;
                }
                const item = mapaLetras[letra];
                item.classList.add("acesa");
                await esperar(650);
                item.classList.remove("acesa");
                await esperar(140);
            }
            if (legenda) legenda.textContent = "Mensagem recebida: " + palavra;
            await esperar(1800);
            palavraAtual++;
            soletrar();
        }

        setTimeout(soletrar, 900);
    }

    // ---------- 3. Botão e progresso da página inicial ----------
    function prepararInicio() {
        const texto = document.getElementById("heroProgresso");
        const botao = document.getElementById("botaoComecar");
        if (!texto && !botao) return;

        const concluidas = lerConcluidas();
        if (concluidas.length === 0) return;

        if (texto) {
            texto.textContent = concluidas.length + " de 7 capítulos concluídos. Hawkins conta com você.";
            texto.classList.remove("escondida");
        }
        if (botao) {
            botao.textContent = concluidas.length === TOTAL_FASES ? "Revisitar capítulos" : "Continuar aventura";
        }
    }

    // ---------- 4. Mapa de capítulos ----------
    function prepararMapa() {
        const barra = document.getElementById("barraProgresso");
        if (!barra) return;

        const concluidas = lerConcluidas();
        concluidas.forEach(numero => {
            const card = document.getElementById("card" + numero);
            if (card) card.classList.add("concluida");
        });

        const porcentagem = Math.round((concluidas.length / TOTAL_FASES) * 100);
        barra.parentElement.setAttribute("aria-valuenow", String(porcentagem));
        requestAnimationFrame(() => {
            barra.style.width = porcentagem + "%";
        });
    }

    // ---------- 5. Página da fase ----------
    function prepararFase() {
        const numeroFase = Number(document.body.dataset.fase);
        if (!numeroFase) return;

        // Selo de capítulo já concluído
        const selo = document.getElementById("seloConcluido");
        if (selo && lerConcluidas().includes(numeroFase)) {
            selo.classList.remove("escondida");
        }

        // Estado acessível dos botões de dica e gabarito
        document.querySelectorAll("[data-alvo]").forEach(botao => {
            const alvo = document.getElementById(botao.dataset.alvo);
            if (!alvo) return;
            const atualizar = () => {
                botao.setAttribute("aria-expanded", String(!alvo.classList.contains("escondida")));
            };
            botao.addEventListener("click", () => requestAnimationFrame(atualizar));
            atualizar();
        });

        prepararEditor();
        observarSucesso(numeroFase);
    }

    // Números de linha, tecla Tab e atalho Ctrl + Enter
    function prepararEditor() {
        const editor = document.getElementById("codigo");
        const numeros = document.getElementById("numerosLinha");
        if (!editor || !numeros) return;

        function atualizarNumeros() {
            const total = editor.value.split("\n").length;
            let texto = "";
            for (let i = 1; i <= total; i++) texto += i + "\n";
            numeros.textContent = texto;
            numeros.scrollTop = editor.scrollTop;
        }

        editor.addEventListener("input", atualizarNumeros);
        editor.addEventListener("scroll", () => {
            numeros.scrollTop = editor.scrollTop;
        });

        // O botão "Recomeçar código" troca o texto sem disparar "input".
        document.addEventListener("click", () => requestAnimationFrame(atualizarNumeros));

        editor.addEventListener("keydown", evento => {
            if (evento.key === "Tab" && !evento.shiftKey) {
                evento.preventDefault();
                editor.setRangeText("    ", editor.selectionStart, editor.selectionEnd, "end");
                atualizarNumeros();
            }
            if (evento.key === "Enter" && (evento.ctrlKey || evento.metaKey)) {
                evento.preventDefault();
                if (typeof window.rodarCodigo === "function") window.rodarCodigo();
            }
        });

        atualizarNumeros();
    }

    // Quando a fase mostra "sucesso", oferece o próximo capítulo.
    function observarSucesso(numeroFase) {
        const mensagem = document.getElementById("mensagem");
        if (!mensagem || !("MutationObserver" in window)) return;

        let aviso = null;
        const observador = new MutationObserver(() => {
            const venceu = mensagem.classList.contains("sucesso");
            if (venceu && !aviso) {
                aviso = document.createElement("div");
                aviso.className = "aviso-avanco";
                aviso.setAttribute("role", "status");
                if (numeroFase < TOTAL_FASES) {
                    aviso.innerHTML =
                        "<span>Capítulo concluído! A próxima missão já está esperando.</span>" +
                        '<a class="botao" href="fase' + (numeroFase + 1) + '.html">Próximo capítulo →</a>';
                } else {
                    aviso.innerHTML =
                        "<span>Vecna foi derrotado. Hawkins está a salvo graças ao seu código!</span>" +
                        '<a class="botao" href="../mapa.html">Voltar ao mapa</a>';
                }
                mensagem.insertAdjacentElement("afterend", aviso);
                const selo = document.getElementById("seloConcluido");
                if (selo) selo.classList.remove("escondida");
            } else if (!venceu && aviso) {
                aviso.remove();
                aviso = null;
            }
        });
        observador.observe(mensagem, { attributes: true, attributeFilter: ["class"] });
    }

    document.addEventListener("DOMContentLoaded", () => {
        prepararRevelacao();
        prepararMuro();
        prepararInicio();
        prepararMapa();
        prepararFase();
    });
})();
