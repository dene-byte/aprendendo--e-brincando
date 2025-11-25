// ===== Banco de palavras (expandido) =====
const palavras = [
    { palavra: "bola", silaba: "bo" },
    { palavra: "casa", silaba: "ca" },
    { palavra: "gato", silaba: "ga" },
    { palavra: "sol", silaba: "so" },
    { palavra: "pão", silaba: "pã" },
    { palavra: "lua", silaba: "lu" },
    { palavra: "rato", silaba: "ra" },
    { palavra: "flor", silaba: "flo" },
    { palavra: "mesa", silaba: "me" },
    { palavra: "vaca", silaba: "va" },
    { palavra: "tatu", silaba: "ta" },
    { palavra: "pato", silaba: "pa" },
    { palavra: "fogo", silaba: "fo" },
    { palavra: "nuvem", silaba: "nu" },
    { palavra: "peixe", silaba: "pei" },
    { palavra: "régua", silaba: "ré" },
    { palavra: "girafa", silaba: "gi" },
    { palavra: "formiga", silaba: "for" },
    { palavra: "leão", silaba: "le" },
    { palavra: "tartaruga", silaba: "ta" },

    // novos itens adicionados
    { palavra: "bicicleta", silaba: "bi" },
    { palavra: "abacaxi", silaba: "a" },
    { palavra: "canela", silaba: "ca" },
    { palavra: "trator", silaba: "tra" },
    { palavra: "colar", silaba: "co" },
    { palavra: "sapato", silaba: "sa" },
    { palavra: "coração", silaba: "co" },
    { palavra: "caderno", silaba: "ca" },
    { palavra: "estrela", silaba: "es" },
    { palavra: "irmão", silaba: "ir" },
    { palavra: "pequeno", silaba: "pe" },
    { palavra: "aviao", silaba: "a" }, // observe: sem acento intencional para compatibilidade
    { palavra: "caneta", silaba: "ca" },
    { palavra: "colher", silaba: "co" },
    { palavra: "castelo", silaba: "cas" },
    { palavra: "melancia", silaba: "me" },
    { palavra: "arvore", silaba: "ar" },
    { palavra: "brinquedo", silaba: "bri" },
    { palavra: "chave", silaba: "cha" },
];

// ===== Variáveis Globais =====
let jogoAtual = 0;
let palavraAtual = null;
const menu = document.getElementById("menu");
const jogo = document.getElementById("jogo");
const titulo = document.getElementById("tituloJogo");
const conteudo = document.getElementById("conteudoJogo");
const feedback = document.getElementById("feedback");

// dificuldade: pode ser 'easy', 'medium', 'hard'
let dificuldade = "medium";
const optionsByDifficulty = { easy: 2, medium: 3, hard: 4 };

// ===== Sons (com verificação) =====
const somAcerto = new Audio("sons/acerto.mp3");
const somErro = new Audio("sons/erro.mp3");
// prevenir erro se arquivo não existir: envolver em try/catch quando tocar

// ===== Função de fala =====
function falar(texto) {
    if ('speechSynthesis' in window) {
        // cancela fala atual com checagem
        if (window.speechSynthesis.cancel) window.speechSynthesis.cancel();
        const fala = new SpeechSynthesisUtterance(texto);
        fala.lang = "pt-BR";
        // opção: ajustar pitch/volume/rate se quiser
        try {
            window.speechSynthesis.speak(fala);
        } catch (e) {
            console.warn("Erro ao usar speechSynthesis:", e);
        }
    } else {
        // fallback discreto (não forçar alert agressivo)
        console.warn("Navegador não suporta speechSynthesis.");
    }
}

// ===== Controle de telas =====
function iniciarJogo(numero) {
    jogoAtual = numero;
    if (menu) menu.classList.add("hidden");
    if (jogo) jogo.classList.remove("hidden");
    if (feedback) {
        feedback.textContent = "";
        feedback.style.color = "";
    }

    if (jogoAtual === 1) iniciarJogo1();
    else iniciarJogo2();
}

function voltarMenu() {
    if (jogo) jogo.classList.add("hidden");
    if (menu) menu.classList.remove("hidden");
    if (conteudo) conteudo.innerHTML = "";
    if (feedback) {
        feedback.textContent = "";
        feedback.style.color = "";
    }
}

// ===== Controle de dificuldade (liga a botões no HTML) =====
function setDificuldade(nivel) {
    if (!optionsByDifficulty[nivel]) return;
    dificuldade = nivel;
    // atualizar UI dos botões se existirem
    document.querySelectorAll(".btn-diff").forEach(b => {
        if (b.dataset && b.dataset.level === nivel) b.classList.add("active");
        else b.classList.remove("active");
    });
}

// helper para tirar todos os estilos de botões de opção
function habilitarOpcoes(enable = true) {
    document.querySelectorAll(".option").forEach(b => {
        b.style.pointerEvents = enable ? "" : "none";
    });
}

// ===== JOGO 1: Os sons das sílaba =====
function iniciarJogo1() {
    if (titulo) titulo.textContent = "🎯 Os sons das sílaba!";
    novaRodada1();
}

function novaRodada1() {
    if (!conteudo) return;
    conteudo.innerHTML = "";
    if (feedback) {
        feedback.textContent = "";
        feedback.style.color = "";
    }

    palavraAtual = palavras[Math.floor(Math.random() * palavras.length)];

    const botaoOuvir = document.createElement("button");
    botaoOuvir.type = "button";
    botaoOuvir.textContent = "🔊 Ouvir sílaba";
    botaoOuvir.onclick = () => falar(palavraAtual.silaba);
    conteudo.appendChild(botaoOuvir);

    const opcoesDiv = document.createElement("div");
    opcoesDiv.className = "opcoes";
    conteudo.appendChild(opcoesDiv);

    // cria um conjunto de opções aleatórias incluindo a palavra alvo
    const numOpcoes = optionsByDifficulty[dificuldade] || 3;
    let opcoes = shuffleArray([...palavras]).slice(0, numOpcoes);

    // garante que a palavraAtual esteja entre as opções
    if (!opcoes.some(o => o.palavra === palavraAtual.palavra)) {
        const idx = Math.floor(Math.random() * opcoes.length);
        opcoes[idx] = palavraAtual;
    }

    opcoes.forEach(op => {
        const btn = document.createElement("div");
        btn.className = "option";
        btn.textContent = op.palavra;
        btn.tabIndex = 0;
        btn.onclick = () => verificarResposta1(op, btn);
        // permitir seleção por teclado (Enter)
        btn.onkeydown = (e) => { if (e.key === "Enter") verificarResposta1(op, btn); };
        opcoesDiv.appendChild(btn);
    });

    habilitarOpcoes(true);
}

function verificarResposta1(opcao, botao) {
    habilitarOpcoes(false);

    if (!palavraAtual) return;

    if (opcao.palavra === palavraAtual.palavra) {
        if (feedback) {
            feedback.textContent = "✅ Muito bem!";
            feedback.style.color = "green";
        }
        botao.classList.add("correct");
        try { somAcerto.currentTime = 0; somAcerto.play(); } catch (e) { /* não fatal */ }
    } else {
        if (feedback) {
            feedback.textContent = "❌ Tente de novo!";
            feedback.style.color = "red";
        }
        botao.classList.add("wrong");
        try { somErro.currentTime = 0; somErro.play(); } catch (e) { /* não fatal */ }
    }

    // pequena pausa antes da próxima rodada
    setTimeout(novaRodada1, 1200);
}

// ===== JOGO 2: Complete a palavra =====
function iniciarJogo2() {
    if (titulo) titulo.textContent = "🔤 Complete a Palavra!";
    novaRodada2();
}

function novaRodada2() {
    if (!conteudo) return;
    conteudo.innerHTML = "";
    if (feedback) {
        feedback.textContent = "";
        feedback.style.color = "";
    }

    palavraAtual = palavras[Math.floor(Math.random() * palavras.length)];

    const botaoOuvir = document.createElement("button");
    botaoOuvir.type = "button";
    botaoOuvir.textContent = "🔊 Ouvir sílaba inicial";
    botaoOuvir.onclick = () => falar(palavraAtual.silaba);
    conteudo.appendChild(botaoOuvir);

    const palavraIncompleta = document.createElement("div");
    // Garantir máscara consistente: um "_" por caractere da sílaba
    const lenSilaba = palavraAtual.silaba.length;
    const mask = "_".repeat(lenSilaba);
    palavraIncompleta.textContent = mask + palavraAtual.palavra.slice(lenSilaba);
    palavraIncompleta.style.fontSize = "2em";
    palavraIncompleta.style.marginTop = "20px";
    conteudo.appendChild(palavraIncompleta);

    const opcoesDiv = document.createElement("div");
    opcoesDiv.className = "opcoes";
    conteudo.appendChild(opcoesDiv);

    const numOpcoes = optionsByDifficulty[dificuldade] || 3;
    let opcoes = shuffleArray([...palavras]).slice(0, numOpcoes);

    // garante que alguma opção tenha a mesma sílaba inicial
    if (!opcoes.some(o => o.silaba === palavraAtual.silaba)) {
        const idx = Math.floor(Math.random() * opcoes.length);
        opcoes[idx] = palavraAtual;
    }

    opcoes.forEach(op => {
        const btn = document.createElement("div");
        btn.className = "option";
        btn.textContent = op.silaba;
        btn.tabIndex = 0;
        btn.onclick = () => verificarResposta2(op, btn);
        btn.onkeydown = (e) => { if (e.key === "Enter") verificarResposta2(op, btn); };
        opcoesDiv.appendChild(btn);
    });

    habilitarOpcoes(true);
}

function verificarResposta2(opcao, botao) {
    habilitarOpcoes(false);

    if (!palavraAtual) return;

    if (opcao.silaba === palavraAtual.silaba) {
        if (feedback) {
            feedback.textContent = "✅ Parabéns!";
            feedback.style.color = "green";
        }
        botao.classList.add("correct");
        try { somAcerto.currentTime = 0; somAcerto.play(); } catch (e) { /* não fatal */ }
    } else {
        if (feedback) {
            feedback.textContent = "❌ Tente novamente!";
            feedback.style.color = "red";
        }
        botao.classList.add("wrong");
        try { somErro.currentTime = 0; somErro.play(); } catch (e) { /* não fatal */ }
    }

    setTimeout(novaRodada2, 1200);
}

// ===== Utilitárias =====
function shuffleArray(array) {
    // Fisher-Yates
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// ===== Inicialização: liga botões de dificuldade se existirem =====
function initBindings() {
    // botões de dificuldade com classe .btn-diff e data-level="easy|medium|hard"
    document.querySelectorAll(".btn-diff").forEach(btn => {
        btn.addEventListener("click", () => {
            const lvl = btn.dataset.level;
            if (lvl) setDificuldade(lvl);
        });
    });

    // botão "voltar" com id voltarMenuBtn (se existir)
    const voltarBtn = document.getElementById("voltarMenuBtn");
    if (voltarBtn) voltarBtn.addEventListener("click", voltarMenu);

    // botões de iniciar jogo podem chamar iniciarJogo(1) ou iniciarJogo(2) diretamente pelo HTML
}

// chama initBindings ao carregar o script (se o DOM já estiver pronto, caso contrário chame após DOMContentLoaded)
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBindings);
} else {
    initBindings();
}
