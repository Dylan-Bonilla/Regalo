
/* =========================================
   UN REGALO QUE NO CABE EN UNA CAJA
   JavaScript principal
========================================= */

"use strict";

/* =========================================
   1. ELEMENTOS PRINCIPALES
========================================= */

const scenes = [...document.querySelectorAll(".scene")];

const progressFill = document.getElementById("progress-fill");
const progressLabel = document.getElementById("progress-label");

const giftLid = document.getElementById("gift-lid");
const openGiftButton = document.getElementById("open-gift");

const musicToggle = document.getElementById("music-toggle");
const backgroundMusic = document.getElementById("background-music");

const imageViewer = document.getElementById("image-viewer");
const viewerImage = document.getElementById("viewer-image");
const viewerClose = document.getElementById("viewer-close");

const envelope = document.getElementById("envelope");
const envelopeContainer = document.getElementById("envelope-container");
const letterPaper = document.getElementById("letter-paper");
const letterContent = document.querySelector(".letter-paper-content");

const openLetterButton = document.getElementById("open-letter");
const letterHint = document.getElementById("letter-hint");
const printLetterButton = document.getElementById("print-letter");

const celebrationLayer = document.getElementById("celebration-layer");

const restartButton = document.getElementById("restart-experience");

const snowCanvas = document.getElementById("snow-canvas");


/* =========================================
   2. CONFIGURACIÓN GENERAL
========================================= */

const TOTAL_SCENES = 6;

const LETTER_CLOSE_FOLD_TIME = 900;
const LETTER_ANIMATION_TIME = 2300;

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

let currentScene = 1;

let giftOpened = false;
let letterOpened = false;
let letterAnimating = false;
let musicPlaying = false;

let celebrationTimeout = null;

let giftTimeouts = [];
let letterTimeouts = [];


/* =========================================
   3. UTILIDADES
========================================= */

// Limpia los temporizadores de un grupo.
function clearTimers(timers) {

    timers.forEach(timer => clearTimeout(timer));

    timers.length = 0;

}


// Programa un temporizador que puede cancelarse.
function scheduleTimeout(callback, delay, timers) {

    const timer = setTimeout(() => {

        callback();

        const index = timers.indexOf(timer);

        if (index !== -1) {
            timers.splice(index, 1);
        }

    }, delay);

    timers.push(timer);

    return timer;

}


/* =========================================
   4. CAMBIO DE ESCENAS
========================================= */

function showScene(sceneNumber) {

    if (
        !Number.isInteger(sceneNumber) ||
        sceneNumber < 1 ||
        sceneNumber > TOTAL_SCENES
    ) {
        return;
    }

    currentScene = sceneNumber;

    scenes.forEach((scene, index) => {

        scene.classList.toggle(
            "active",
            index + 1 === sceneNumber
        );

    });

    updateProgress();

    const activeScene = document.getElementById(
        `scene-${sceneNumber}`
    );

    if (activeScene) {
        activeScene.scrollTop = 0;
    }

    if (sceneNumber === 6) {
        startCelebration();
    } else {
        stopCelebration();
    }

}


function updateProgress() {

    if (!progressFill || !progressLabel) {
        return;
    }

    const percentage = (currentScene / TOTAL_SCENES) * 100;

    progressFill.style.width = `${percentage}%`;

    progressLabel.textContent =
        `${String(currentScene).padStart(2, "0")} / ${String(TOTAL_SCENES).padStart(2, "0")}`;

}


// Botones de continuación.
document.querySelectorAll(".next-scene").forEach(button => {

    button.addEventListener("click", () => {

        const nextScene = Number(button.dataset.next);

        showScene(nextScene);

    });

});


/* =========================================
   5. APERTURA DEL REGALO
========================================= */

if (openGiftButton) {

    openGiftButton.addEventListener("click", () => {

        if (giftOpened) {
            return;
        }

        giftOpened = true;

        openGiftButton.disabled = true;

        openGiftButton.innerHTML = `
            <span>Una sorpresa te espera...</span>
            <span class="button-arrow">✧</span>
        `;

        if (giftLid) {

            giftLid.style.transform =
                "rotate(-115deg) translate(-15px, -35px)";

        }

        scheduleTimeout(() => {

            createParticles(18);

        }, 500, giftTimeouts);

        scheduleTimeout(() => {

            showScene(2);

        }, 1700, giftTimeouts);

    });

}


/* =========================================
   6. MÚSICA DE FONDO
========================================= */

function updateMusicInterface(isPlaying) {

    if (!musicToggle) {
        return;
    }

    musicPlaying = isPlaying;

    musicToggle.setAttribute(
        "aria-pressed",
        String(isPlaying)
    );

    musicToggle.setAttribute(
        "aria-label",
        isPlaying ? "Pausar música" : "Activar música"
    );

    const label = musicToggle.querySelector(".music-label");
    const icon = musicToggle.querySelector(".music-icon");

    if (label) {
        label.textContent = isPlaying ? "Pausar" : "Música";
    }

    if (icon) {
        icon.textContent = "♫";
    }

}


if (musicToggle && backgroundMusic) {

    musicToggle.addEventListener("click", async () => {

        if (!musicPlaying) {

            try {

                await backgroundMusic.play();

                updateMusicInterface(true);

            } catch (error) {

                console.warn(
                    "No se pudo reproducir la música:",
                    error
                );

                updateMusicInterface(false);

                alert(
                    "No se pudo reproducir la música. Comprueba que christmas.mp3 esté en assets/audio/."
                );

            }

        } else {

            backgroundMusic.pause();

            updateMusicInterface(false);

        }

    });


    backgroundMusic.addEventListener("ended", () => {

        updateMusicInterface(false);

    });

    backgroundMusic.addEventListener("pause", () => {

        updateMusicInterface(false);

    });

    backgroundMusic.addEventListener("play", () => {

        updateMusicInterface(true);

    });

}


/* =========================================
   7. GALERÍA DE RECUERDOS
========================================= */

const memoryImages = document.querySelectorAll(".memory-image");


memoryImages.forEach(image => {

    image.addEventListener("click", () => {

        if (
            !imageViewer ||
            !viewerImage ||
            !image.src
        ) {
            return;
        }

        viewerImage.src = image.src;
        viewerImage.alt = image.alt || "Recuerdo especial";

        imageViewer.classList.add("open");

        imageViewer.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

    });

});


function closeImageViewer() {

    if (!imageViewer || !viewerImage) {
        return;
    }

    imageViewer.classList.remove("open");

    imageViewer.setAttribute("aria-hidden", "true");

    viewerImage.src = "";

    document.body.style.overflow = "";

}


if (viewerClose) {

    viewerClose.addEventListener("click", closeImageViewer);

}


if (imageViewer) {

    imageViewer.addEventListener("click", event => {

        if (event.target === imageViewer) {
            closeImageViewer();
        }

    });

}


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeImageViewer();
    }

});


/* =========================================
   8. APERTURA Y EXTRACCIÓN DE LA CARTA
========================================= */

// Calcula el tamaño necesario para mostrar la carta.
function calculateLetterHeight() {

    if (
        !letterPaper ||
        !letterContent ||
        !envelopeContainer
    ) {
        return;
    }

    const contentHeight = letterContent.scrollHeight;

    const minimumHeight = window.innerWidth <= 600 ? 370 : 400;
    const maximumHeight = 620;

    const finalHeight = Math.min(
        Math.max(contentHeight + 45, minimumHeight),
        maximumHeight
    );

    letterPaper.style.setProperty(
        "--letter-height",
        `${finalHeight}px`
    );

    envelopeContainer.style.setProperty(
        "--letter-height",
        `${finalHeight}px`
    );

}


// Actualiza el botón de la carta.
function updateLetterButton(isOpen) {

    if (!openLetterButton) {
        return;
    }

    if (isOpen) {

        openLetterButton.innerHTML = `
            <span>Cerrar mi carta</span>
            <span class="button-arrow">♡</span>
        `;

        openLetterButton.setAttribute(
            "aria-label",
            "Cerrar la carta"
        );

    } else {

        openLetterButton.innerHTML = `
            <span>Abrir mi carta</span>
            <span class="button-arrow">✧</span>
        `;

        openLetterButton.setAttribute(
            "aria-label",
            "Abrir la carta"
        );

    }

}


// Abre y extrae la carta.
function openLetter() {

    if (
        letterOpened ||
        letterAnimating ||
        !envelope ||
        !envelopeContainer
    ) {
        return;
    }

    clearTimers(letterTimeouts);

    letterAnimating = true;
    letterOpened = true;

    calculateLetterHeight();

    envelope.classList.remove("closing");

    envelopeContainer.classList.add("letter-open");

    requestAnimationFrame(() => {

        envelope.classList.add("open");

    });

    updateLetterButton(true);

    if (letterHint) {

        letterHint.textContent =
            "Tómate tu tiempo. Estas palabras son para ti.";

    }

    createParticles(12);

    scheduleTimeout(() => {

        letterAnimating = false;

    }, reducedMotion ? 50 : LETTER_ANIMATION_TIME, letterTimeouts);

}


// Cierra la carta en dos fases.
function closeLetter() {

    if (
        !letterOpened ||
        letterAnimating ||
        !envelope ||
        !envelopeContainer
    ) {
        return;
    }

    clearTimers(letterTimeouts);

    letterAnimating = true;
    letterOpened = false;

    envelope.classList.add("closing");

    updateLetterButton(false);

    if (letterHint) {

        letterHint.textContent =
            "Guardando estas palabras con cariño...";

    }

    scheduleTimeout(() => {

        envelope.classList.remove("open");
        envelope.classList.remove("closing");

        envelopeContainer.classList.remove("letter-open");

        if (letterHint) {

            letterHint.textContent =
                "Abre el sobre para descubrir la carta.";

        }

    }, reducedMotion ? 0 : LETTER_CLOSE_FOLD_TIME, letterTimeouts);


    scheduleTimeout(() => {

        letterAnimating = false;

    }, reducedMotion ? 50 : LETTER_ANIMATION_TIME, letterTimeouts);

}


if (openLetterButton) {

    openLetterButton.addEventListener("click", () => {

        if (letterAnimating) {
            return;
        }

        if (letterOpened) {
            closeLetter();
        } else {
            openLetter();
        }

    });

}


// Recalcula el tamaño cuando cambia la pantalla.
window.addEventListener("resize", () => {

    if (letterOpened) {
        calculateLetterHeight();
    }

});


/* =========================================
   9. DESCARGAR LA CARTA DIRECTAMENTE EN PDF
========================================= */

if (printLetterButton) {

    printLetterButton.addEventListener("click", async () => {

        if (!letterContent) {

            alert("No se encontró el contenido de la carta.");

            return;

        }

        if (typeof html2pdf === "undefined") {

            alert(
                "No se pudo cargar el generador de PDF. Comprueba tu conexión a internet."
            );

            return;

        }

        const originalButtonText = printLetterButton.innerHTML;

        let pdfWrapper = null;

        printLetterButton.disabled = true;

        printLetterButton.innerHTML = "Preparando carta...";

        try {

            // Copiamos el contenido sin modificar la carta original.
            const letterCopy = letterContent.cloneNode(true);

            // Preparamos el contenido para el documento PDF.
            letterCopy.style.display = "block";
            letterCopy.style.width = "100%";
            letterCopy.style.height = "auto";
            letterCopy.style.minHeight = "0";
            letterCopy.style.maxHeight = "none";
            letterCopy.style.opacity = "1";
            letterCopy.style.transform = "none";
            letterCopy.style.overflow = "visible";
            letterCopy.style.color = "#5e4240";
            letterCopy.style.background = "#ffffff";
            letterCopy.style.padding = "0";

            // Evitamos que los elementos internos aparezcan ocultos.
            letterCopy.querySelectorAll("*").forEach(element => {

                element.style.opacity = "1";
                element.style.visibility = "visible";
                element.style.transform = "none";

            });

            // Contenedor temporal para que html2canvas pueda medirlo.
            pdfWrapper = document.createElement("div");

            pdfWrapper.style.position = "fixed";
            pdfWrapper.style.left = "-10000px";
            pdfWrapper.style.top = "0";
            pdfWrapper.style.width = "760px";
            pdfWrapper.style.padding = "0";
            pdfWrapper.style.margin = "0";
            pdfWrapper.style.background = "#ffffff";
            pdfWrapper.style.zIndex = "-1";

            pdfWrapper.appendChild(letterCopy);

            document.body.appendChild(pdfWrapper);

            // Esperamos a que el navegador calcule los estilos.
            await new Promise(resolve => {
                requestAnimationFrame(resolve);
            });

            const options = {

                margin: [20, 18, 20, 18],

                filename: "Carta-de-Navidad-para-Kat.pdf",

                image: {
                    type: "jpeg",
                    quality: 0.98
                },

                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    backgroundColor: "#ffffff",
                    scrollX: 0,
                    scrollY: 0
                },

                jsPDF: {
                    unit: "mm",
                    format: "a4",
                    orientation: "portrait"
                },

                pagebreak: {
                    mode: ["css", "legacy"],
                    avoid: [".letter-signature"]
                }

            };

            // Generamos y descargamos el archivo sin abrir otra pestaña.
            await html2pdf()
                .set(options)
                .from(letterCopy)
                .save();

        } catch (error) {

            console.error(
                "Error al generar el PDF:",
                error
            );

            alert(
                "No se pudo generar el PDF. Inténtalo nuevamente."
            );

        } finally {

            // Eliminamos el documento temporal.
            if (pdfWrapper) {
                pdfWrapper.remove();
            }

            printLetterButton.disabled = false;

            printLetterButton.innerHTML = originalButtonText;

        }

    });

}


/* =========================================
   10. NIEVE ANIMADA
========================================= */

let snowContext = null;
let snowflakes = [];

let animationFrame = null;

let canvasWidth = 0;
let canvasHeight = 0;

if (snowCanvas) {
    snowContext = snowCanvas.getContext("2d");
}


// Ajusta el lienzo al tamaño de pantalla.
function resizeSnowCanvas() {

    if (!snowCanvas || !snowContext) {
        return;
    }

    const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        1.5
    );

    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;

    snowCanvas.width = Math.round(canvasWidth * pixelRatio);
    snowCanvas.height = Math.round(canvasHeight * pixelRatio);

    snowCanvas.style.width = `${canvasWidth}px`;
    snowCanvas.style.height = `${canvasHeight}px`;

    snowContext.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    createSnowflakes();

}


// Genera los copos.
function createSnowflakes() {

    if (!canvasWidth || !canvasHeight) {
        return;
    }

    const area = canvasWidth * canvasHeight;

    const quantity = Math.min(
        100,
        Math.max(25, Math.floor(area / 14000))
    );

    snowflakes = [];

    for (let i = 0; i < quantity; i++) {

        snowflakes.push({

            x: Math.random() * canvasWidth,

            y: Math.random() * canvasHeight,

            radius: Math.random() * 2.2 + 0.5,

            speed: Math.random() * 0.7 + 0.25,

            wind: Math.random() * 0.5 - 0.25,

            opacity: Math.random() * 0.55 + 0.2

        });

    }

}


// Dibuja y mueve los copos.
function drawSnow() {

    if (!snowContext) {
        return;
    }

    snowContext.clearRect(
        0,
        0,
        canvasWidth,
        canvasHeight
    );

    snowflakes.forEach(flake => {

        snowContext.beginPath();

        snowContext.arc(
            flake.x,
            flake.y,
            flake.radius,
            0,
            Math.PI * 2
        );

        snowContext.fillStyle =
            `rgba(255, 248, 236, ${flake.opacity})`;

        snowContext.fill();

        flake.y += flake.speed;
        flake.x += flake.wind;

        if (flake.y > canvasHeight + 5) {

            flake.y = -5;
            flake.x = Math.random() * canvasWidth;

        }

        if (flake.x > canvasWidth + 5) {
            flake.x = -5;
        }

        if (flake.x < -5) {
            flake.x = canvasWidth + 5;
        }

    });

}


// Bucle de animación.
function animateSnow() {

    if (document.hidden || reducedMotion) {

        animationFrame = null;

        return;

    }

    drawSnow();

    animationFrame = requestAnimationFrame(animateSnow);

}


// Inicia la nieve.
function startSnow() {

    if (
        reducedMotion ||
        document.hidden ||
        animationFrame !== null ||
        !snowContext
    ) {
        return;
    }

    animationFrame = requestAnimationFrame(animateSnow);

}


// Detiene la nieve.
function stopSnow() {

    if (animationFrame !== null) {

        cancelAnimationFrame(animationFrame);

        animationFrame = null;

    }

}


window.addEventListener("resize", resizeSnowCanvas);


document.addEventListener("visibilitychange", () => {

    if (document.hidden) {

        stopSnow();

    } else {

        startSnow();

    }

});


/* =========================================
   11. PARTÍCULAS DE CELEBRACIÓN
========================================= */

function createParticles(quantity = 25) {

    if (reducedMotion || !celebrationLayer) {
        return;
    }

    const symbols = ["✦", "✧", "♡", "·", "❋"];

    for (let i = 0; i < quantity; i++) {

        const particle = document.createElement("span");

        particle.className = "celebration-particle";

        particle.textContent =
            symbols[Math.floor(Math.random() * symbols.length)];

        const position = Math.random() * 100;
        const duration = Math.random() * 2 + 2;

        particle.style.left = `${position}%`;

        particle.style.bottom = `${Math.random() * 20}%`;

        particle.style.fontSize =
            `${Math.random() * 15 + 10}px`;

        particle.style.setProperty(
            "--duration",
            `${duration}s`
        );

        celebrationLayer.appendChild(particle);

        setTimeout(() => {

            particle.remove();

        }, duration * 1000 + 100);

    }

}


// Inicia la celebración de la escena final.
function startCelebration() {

    stopCelebration();

    createParticles(35);

    if (!reducedMotion) {

        celebrationTimeout = setInterval(() => {

            createParticles(10);

        }, 2200);

    }

}


// Detiene la generación continua de partículas.
function stopCelebration() {

    if (celebrationTimeout !== null) {

        clearInterval(celebrationTimeout);

        celebrationTimeout = null;

    }

}


/* =========================================
   12. REINICIAR LA EXPERIENCIA
========================================= */

if (restartButton) {

    restartButton.addEventListener("click", () => {

        // Cancelamos animaciones pendientes.
        clearTimers(giftTimeouts);
        clearTimers(letterTimeouts);

        // Regresamos a la primera escena.
        showScene(1);

        // Restablecemos la caja.
        giftOpened = false;

        if (giftLid) {
            giftLid.style.transform = "";
        }

        if (openGiftButton) {

            openGiftButton.disabled = false;

            openGiftButton.innerHTML = `
                <span>Desenvolver la sorpresa</span>
                <span class="button-arrow">✧</span>
            `;

        }

        // Restablecemos la carta.
        letterOpened = false;
        letterAnimating = false;

        if (envelope) {

            envelope.classList.remove("open");
            envelope.classList.remove("closing");

        }

        if (envelopeContainer) {

            envelopeContainer.classList.remove("letter-open");

        }

        updateLetterButton(false);

        if (letterHint) {

            letterHint.textContent =
                "Abre el sobre para descubrir la carta.";

        }

        // Detenemos y limpiamos la celebración.
        stopCelebration();

        if (celebrationLayer) {
            celebrationLayer.innerHTML = "";
        }

        // Cerramos el visor de imágenes.
        closeImageViewer();

    });

}


/* =========================================
   13. INICIALIZACIÓN
========================================= */

function initializeExperience() {

    showScene(1);

    resizeSnowCanvas();

    startSnow();

    // La música comienza pausada.
    if (backgroundMusic) {

        backgroundMusic.pause();

        backgroundMusic.currentTime = 0;

    }

    updateMusicInterface(false);

    // Calculamos las dimensiones iniciales de la carta.
    calculateLetterHeight();

    console.log(
        "🎄 Experiencia navideña inicializada correctamente."
    );

}


initializeExperience();