const board = document.getElementById("game");
const mario = document.querySelector(".mario");
const pipe = document.querySelector(".pipe");
const clouds = document.querySelector(".clouds");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayText = document.getElementById("overlay-text");

const MARIO_SRC = "./imagens/mario.gif";
const GAME_OVER_SRC = "./imagens/game-over.png";
const JUMP_KEYS = ["Space", "ArrowUp", "KeyW"];

let state = "ready"; // ready | running | over
let score = 0;
let best = 0;
let frame = null;
let lastPipeX = null;

try { best = Number(localStorage.getItem("mario-best")) || 0; } catch (_) {}
bestEl.textContent = best;

// Pulo: não reinicia se o Mario já estiver no ar
function jump() {
    if (mario.classList.contains("jump")) return;
    mario.classList.add("jump");
}
mario.addEventListener("animationend", () => mario.classList.remove("jump"));

function start() {
    state = "running";
    score = 0;
    lastPipeX = null;
    scoreEl.textContent = 0;

    // volta tudo ao estado inicial
    mario.src = MARIO_SRC;
    mario.classList.remove("dead", "jump");
    mario.style.bottom = "";
    pipe.style.left = "";
    pipe.style.animation = "";
    clouds.style.animationPlayState = "running";

    overlay.classList.add("hidden");
    board.classList.remove("running");
    void board.offsetWidth; // reinicia a animação do cano do começo
    board.classList.add("running");

    frame = requestAnimationFrame(loop);
}

function gameOver(pipeX, marioBottom) {
    state = "over";
    cancelAnimationFrame(frame);

    // congela o cano e o Mario onde bateram
    pipe.style.animation = "none";
    pipe.style.left = `${pipeX}px`;
    mario.classList.remove("jump");
    mario.style.bottom = `${marioBottom}px`;
    mario.src = GAME_OVER_SRC;
    mario.classList.add("dead");
    clouds.style.animationPlayState = "paused";

    if (score > best) {
        best = score;
        bestEl.textContent = best;
        try { localStorage.setItem("mario-best", String(best)); } catch (_) {}
    }

    overlayTitle.textContent = "Game Over";
    overlayText.innerHTML = `Você fez <strong>${score}</strong> ponto${score === 1 ? "" : "s"}. Aperte <kbd>Espaço</kbd> ou toque para jogar de novo`;
    // pequena pausa pra um toque acidental não reiniciar na hora
    setTimeout(() => overlay.classList.remove("hidden"), 300);
}

// Verifica colisão comparando as caixas reais das imagens
function loop() {
    const m = mario.getBoundingClientRect();
    const p = pipe.getBoundingClientRect();
    const boardRect = board.getBoundingClientRect();

    // margem para o desenho do Mario (a imagem tem bordas transparentes)
    const padX = m.width * 0.25;
    const padTop = m.height * 0.2;
    const hit =
        m.right - padX > p.left + 6 &&
        m.left + padX < p.right - 6 &&
        m.bottom - padTop > p.top + 4;

    if (hit) {
        const marioBottom = boardRect.bottom - m.bottom - 21; // 21 = borda do chão
        gameOver(p.left - boardRect.left, Math.max(0, marioBottom));
        return;
    }

    // ganha 1 ponto a cada cano que passa pelo Mario
    if (lastPipeX !== null && p.left > lastPipeX + 100) {
        score++;
        scoreEl.textContent = score;
    }
    lastPipeX = p.left;

    frame = requestAnimationFrame(loop);
}

function action() {
    if (state === "running") jump();
    else if (!overlay.classList.contains("hidden")) start();
}

document.addEventListener("keydown", (e) => {
    if (!JUMP_KEYS.includes(e.code) || e.repeat) return;
    e.preventDefault();
    action();
});

board.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    action();
});
