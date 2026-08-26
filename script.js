const newNowBtn = document.getElementById("newNowBtn");

const homeScreen = document.getElementById("homeScreen");
const cameraScreen = document.getElementById("cameraScreen");
const previewScreen = document.getElementById("previewScreen");

const camera = document.getElementById("camera");
const canvas = document.getElementById("canvas");

const captureBtn = document.getElementById("captureBtn");
const switchCameraBtn = document.getElementById("switchCameraBtn");
const backCameraBtn = document.getElementById("backCameraBtn");

const environmentPreview = document.getElementById("environmentPreview");
const selfiePreview = document.getElementById("selfiePreview");

const publishBtn = document.getElementById("publishBtn");
const cancelBtn = document.getElementById("cancelBtn");

const locationText = document.getElementById("locationText");

const nearbySection = document.getElementById("nearbySection");
const nowList = document.getElementById("nowList");
const blockedMessage = document.getElementById("blockedMessage");

const cameraTitle = document.getElementById("cameraTitle");
const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");

let stream = null;
let facingMode = "environment";
let etapa = "ambiente";
let fotoAmbiente = null;
let fotoSelfie = null;
let localizacao = null;

document.addEventListener("DOMContentLoaded", function () {
    verificarNow();
});

newNowBtn.addEventListener("click", async function () {
    etapa = "ambiente";
    atualizarEtapa();

    homeScreen.classList.add("hidden");
    cameraScreen.classList.remove("hidden");

    await abrirCamera();
});

async function abrirCamera() {
    pararCamera();

    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: facingMode
            },
            audio: false
        });

        camera.srcObject = stream;
    } catch (erro) {
        console.error(erro);

        alert(
            "Não foi possível acessar a câmera.\n\n" +
            "Verifique se você permitiu o acesso à câmera."
        );

        cameraScreen.classList.add("hidden");
        homeScreen.classList.remove("hidden");
    }
}

switchCameraBtn.addEventListener("click", async function () {
    if (facingMode === "environment") {
        facingMode = "user";
    } else {
        facingMode = "environment";
    }

    await abrirCamera();
});

captureBtn.addEventListener("click", function () {
    if (!stream) {
        alert("A câmera ainda não está disponível.");
        return;
    }

    const largura = camera.videoWidth;
    const altura = camera.videoHeight;

    canvas.width = largura;
    canvas.height = altura;

    const contexto = canvas.getContext("2d");

    if (etapa === "selfie" && facingMode === "user") {
        contexto.translate(largura, 0);
        contexto.scale(-1, 1);
    }

    contexto.drawImage(
        camera,
        0,
        0,
        largura,
        altura
    );

    const foto = canvas.toDataURL(
        "image/jpeg",
        0.9
    );

    if (etapa === "ambiente") {
        fotoAmbiente = foto;
        etapa = "selfie";
        facingMode = "user";

        atualizarEtapa();
        abrirCamera();
    } else {
        fotoSelfie = foto;

        environmentPreview.src = fotoAmbiente;
        selfiePreview.src = fotoSelfie;

        pararCamera();

        cameraScreen.classList.add("hidden");
        previewScreen.classList.remove("hidden");

        obterLocalizacao();
    }
});

function atualizarEtapa() {
    if (etapa === "ambiente") {
        cameraTitle.textContent =
            "Tire uma foto do ambiente";

        step1.classList.add("active");
        step2.classList.remove("active");
    } else {
        cameraTitle.textContent =
            "Agora tire uma selfie";

        step1.classList.remove("active");
        step2.classList.add("active");
    }
}

function pararCamera() {
    if (stream) {
        stream
            .getTracks()
            .forEach(function (track) {
                track.stop();
            });

        stream = null;
        camera.srcObject = null;
    }
}

backCameraBtn.addEventListener("click", function () {
    pararCamera();

    cameraScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");

    limparFotos();
});

function obterLocalizacao() {
    locationText.textContent =
        "📍 Obtendo localização...";

    if (!navigator.geolocation) {
        locationText.textContent =
            "📍 Seu navegador não suporta localização.";

        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (posicao) {
            const latitude =
                posicao.coords.latitude;

            const longitude =
                posicao.coords.longitude;

            localizacao = {
                latitude: latitude,
                longitude: longitude
            };

            locationText.innerHTML =
                `📍 Localização encontrada<br>
                <small>
                Latitude: ${latitude.toFixed(5)}
                <br>
                Longitude: ${longitude.toFixed(5)}
                </small>`;
        },
        function (erro) {
            console.error(erro);

            locationText.textContent =
                "📍 Não foi possível obter sua localização.";
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

publishBtn.addEventListener("click", function () {
    if (!fotoAmbiente) {
        alert(
            "Você precisa tirar a foto do ambiente."
        );

        return;
    }

    if (!fotoSelfie) {
        alert(
            "Você precisa tirar a selfie."
        );

        return;
    }

    if (!localizacao) {
        alert(
            "Aguarde sua localização ser encontrada."
        );

        return;
    }

    const now = {
        id: Date.now(),
        fotoAmbiente: fotoAmbiente,
        fotoSelfie: fotoSelfie,
        latitude: localizacao.latitude,
        longitude: localizacao.longitude,
        data: new Date().toISOString()
    };

    localStorage.setItem(
        "meuNow",
        JSON.stringify(now)
    );

    alert(
        "✨ Seu Now foi publicado com sucesso!"
    );

    limparFotos();

    previewScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");

    verificarNow();
});

cancelBtn.addEventListener("click", function () {
    pararCamera();
    limparFotos();

    previewScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");

    verificarNow();
});

function limparFotos() {
    fotoAmbiente = null;
    fotoSelfie = null;
    localizacao = null;
}

function verificarNow() {
    const nowSalvo =
        localStorage.getItem("meuNow");

    if (!nowSalvo) {
        mostrarBloqueado();
        return;
    }

    try {
        const now = JSON.parse(nowSalvo);

        const dataNow =
            new Date(now.data);

        const agora = new Date();

        const diferenca =
            agora.getTime() -
            dataNow.getTime();

        const vinteQuatroHoras =
            24 * 60 * 60 * 1000;

        if (diferenca > vinteQuatroHoras) {
            localStorage.removeItem("meuNow");

            mostrarBloqueado();

            return;
        }

        mostrarNow(now);

    } catch (erro) {
        console.error(erro);

        localStorage.removeItem("meuNow");

        mostrarBloqueado();
    }
}

function mostrarBloqueado() {
    nearbySection.classList.add("hidden");
    blockedMessage.classList.remove("hidden");
}

function mostrarNow(now) {
    blockedMessage.classList.add("hidden");
    nearbySection.classList.remove("hidden");

    nowList.innerHTML = "";

    const card =
        document.createElement("div");

    card.className = "now-card";

    card.innerHTML = `
        <div class="now-header">
            <div class="now-user">
                Meu Now
            </div>

            <div class="now-location">
                📍 Você está aqui
            </div>
        </div>

        <div class="photo-stack">
            <img
                src="${now.fotoAmbiente}"
                class="photo main"
                alt="Foto do ambiente"
            >

            <img
                src="${now.fotoSelfie}"
                class="photo secondary"
                alt="Selfie"
            >
        </div>

        <div class="drag-info">
            ✨ Seu Now está ativo por 24 horas.
        </div>
    `;

    nowList.appendChild(card);
}