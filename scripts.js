// ===== Pegando os elementos do HTML =====
let astronauta = document.getElementById("astronauta");
let moeda = document.getElementById("moeda");
let placar = document.getElementById("placar");
let tempoTexto = document.getElementById("tempo");
let nivelTexto = document.getElementById("nivel");
let aviso = document.getElementById("aviso");
let telaInicio = document.getElementById("inicio");
let telaFim = document.getElementById("fim");
let mensagem = document.getElementById("mensagem");
let recordeTexto = document.getElementById("recorde");
let recordeInicio = document.getElementById("recorde-inicio");
let botao = document.getElementById("botao");

let nuvens = [document.getElementById("nuvem1"), document.getElementById("nuvem2")];

let canosCima = [document.getElementById("cima1"), document.getElementById("cima2")];
let canosBaixo = [document.getElementById("baixo1"), document.getElementById("baixo2")];


const TEMPO_TOTAL = 90;        
const SEGUNDOS_POR_NIVEL = 10;   
const VELOCIDADE_INICIAL = 4;
const VELOCIDADE_MAXIMA = 8.5;
const ABERTURA_INICIAL = 220;
const ABERTURA_MINIMA = 165;
const TAMANHO_MOEDA = 40;

let larguraTela = window.innerWidth;
let alturaTela = window.innerHeight;

let jogando = false;
let acabou = false;

let y = alturaTela / 2;
let x = 180;
let velocidade = 0;      // velocidade vertical do astronauta
let gravidade = 0.4;
let pulo = -7;

let nivel = 1;
let velocidadeCanos = VELOCIDADE_INICIAL;
let abertura = ABERTURA_INICIAL;           // abertura usada nos NOVOS canos
let aberturaCano = [ABERTURA_INICIAL, ABERTURA_INICIAL]; // abertura de cada cano
let distanciaCanos = larguraTela / 2 + 100;

let canoX = [larguraTela + 200, larguraTela + 200 + distanciaCanos];
let canoGap = [200, 300];

let moedaX = 0;
let moedaY = 0;
let moedaAtiva = false;
let moedas = 0;

let tempo = TEMPO_TOTAL;
let decorrido = 0;
let relogio;
let jogo;


let recorde = 0;
try {
  recorde = parseInt(localStorage.getItem("astroRecorde")) || 0;
} catch (e) {}
if (recorde > 0) {
  recordeInicio.textContent = "🏆 Recorde: " + recorde + " moedas";
}


document.addEventListener("keydown", function (evento) {
  if (evento.code == "Space" || evento.code == "ArrowUp") {
    evento.preventDefault();
    pular();
  }
});

document.addEventListener("mousedown", function (evento) {
  if (evento.target == botao) return;
  pular();
});

botao.addEventListener("click", function () {
  location.reload();
});

function pular() {
  if (acabou) return;
  if (jogando == false) {
    comecar();
  }
  velocidade = pulo;
}

function comecar() {
  jogando = true;
  telaInicio.classList.add("escondido");
  astronauta.classList.remove("flutuando");

  relogio = setInterval(function () {
    tempo = tempo - 1;
    decorrido = decorrido + 1;
    tempoTexto.textContent = "⏱ " + tempo;

    if (tempo <= 10) {
      tempoTexto.classList.add("alerta");
    }

    // a cada X segundos o jogo fica mais difícil
    if (decorrido % SEGUNDOS_POR_NIVEL == 0 && tempo > 0) {
      subirNivel();
    }

    if (tempo <= 0) {
      fimDeJogo("Acabou o tempo!");
    }
  }, 1000);

  jogo = setInterval(atualizar, 16);
}


function subirNivel() {
  nivel = nivel + 1;
  velocidadeCanos = Math.min(VELOCIDADE_INICIAL + (nivel - 1) * 0.5, VELOCIDADE_MAXIMA);
  abertura = Math.max(ABERTURA_INICIAL - (nivel - 1) * 8, ABERTURA_MINIMA);

  nivelTexto.textContent = "NÍVEL " + nivel;
  aviso.textContent = "NÍVEL " + nivel;
  aviso.classList.remove("mostrar");
  void aviso.offsetWidth;          
  aviso.classList.add("mostrar");
}

function sortearAbertura(a) {
  return Math.floor(Math.random() * (alturaTela - a - 200)) + 100;
}

function bateu(x1, y1, l1, a1, x2, y2, l2, a2) {
  return x1 < x2 + l2 && x1 + l1 > x2 && y1 < y2 + a2 && y1 + a1 > y2;
}

function atualizar() {
  alturaTela = window.innerHeight;

  velocidade = velocidade + gravidade;
  y = y + velocidade;

  if (y < 28) {
    y = 28;
    velocidade = 0;
  }
  if (y + astronauta.offsetHeight > alturaTela - 28) {   // chão
    fimDeJogo("Você caiu!");
  }

  for (let i = 0; i < 2; i++) {
    canoX[i] = canoX[i] - velocidadeCanos;

   
    if (canoX[i] < -canosCima[i].offsetWidth) {
      let outro = 1 - i;
      canoX[i] = canoX[outro] + distanciaCanos;
      aberturaCano[i] = abertura;
      canoGap[i] = sortearAbertura(abertura);

      
      if (moedaAtiva == false && Math.random() < 0.8) {
        let folga = (aberturaCano[i] - TAMANHO_MOEDA - 60) / 2;
        moedaAtiva = true;
        moedaX = canoX[i] + (canosCima[i].offsetWidth - TAMANHO_MOEDA) / 2;
        moedaY = canoGap[i] + aberturaCano[i] / 2 - TAMANHO_MOEDA / 2
                 + (Math.random() * 2 - 1) * folga;
      }
    }

    let larguraCano = canosCima[i].offsetWidth;
    let alturaBaixo = alturaTela - canoGap[i] - aberturaCano[i];

    canosCima[i].style.left = canoX[i] + "px";
    canosCima[i].style.height = canoGap[i] + "px";

    canosBaixo[i].style.left = canoX[i] + "px";
    canosBaixo[i].style.height = alturaBaixo + "px";

    let aw = astronauta.offsetWidth - 20;
    let ah = astronauta.offsetHeight - 20;

    if (bateu(x + 10, y + 10, aw, ah, canoX[i] + 5, 0, larguraCano - 10, canoGap[i])) {
      fimDeJogo("Bateu no cano de cima!");
    }
    if (bateu(x + 10, y + 10, aw, ah, canoX[i] + 5, canoGap[i] + aberturaCano[i], larguraCano - 10, alturaBaixo)) {
      fimDeJogo("Bateu no cano de baixo!");
    }
  }

  if (moedaAtiva) {
    moedaX = moedaX - velocidadeCanos;
    moeda.style.display = "block";
    moeda.style.left = moedaX + "px";
    moeda.style.top = moedaY + "px";

    if (bateu(x, y, astronauta.offsetWidth, astronauta.offsetHeight,
              moedaX, moedaY, TAMANHO_MOEDA, TAMANHO_MOEDA)) {
      moedas = moedas + 1;
      placar.textContent = "🪙 x " + moedas;
      moedaAtiva = false;
      moeda.style.display = "none";
    }

    if (moedaX < -50) {
      moedaAtiva = false;
      moeda.style.display = "none";
    }
  }

  for (let i = 0; i < 2; i++) {
    let posicao = nuvens[i].offsetLeft - 1;
    if (posicao <= -larguraTela) {
      posicao = larguraTela;
    }
    nuvens[i].style.left = posicao + "px";
  }

  astronauta.style.top = y + "px";
 
  let angulo = Math.max(-25, Math.min(40, velocidade * 3));
  astronauta.style.transform = "rotate(" + angulo + "deg)";
}

function fimDeJogo(motivo) {
  if (acabou) return;
  acabou = true;

  clearInterval(jogo);
  clearInterval(relogio);

  astronauta.src = "imagens/perdeu.png";
  mensagem.textContent = motivo + "  |  Moedas: " + moedas + "  |  Nível: " + nivel;

  if (moedas > recorde) {
    recorde = moedas;
    try {
      localStorage.setItem("astroRecorde", recorde);
    } catch (e) {}
    recordeTexto.textContent = "🏆 Novo recorde: " + recorde + " moedas!";
  } else {
    recordeTexto.textContent = "🏆 Recorde: " + recorde + " moedas";
  }

  telaFim.classList.remove("escondido");
}

astronauta.style.top = y + "px";
nuvens[0].style.left = "0px";
nuvens[1].style.left = larguraTela + "px";
canosCima[0].style.left = canoX[0] + "px";
canosCima[1].style.left = canoX[1] + "px";
canosBaixo[0].style.left = canoX[0] + "px";
canosBaixo[1].style.left = canoX[1] + "px";
