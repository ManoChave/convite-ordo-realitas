const screens = {
  intro: document.querySelector("#introScreen"),
  identity: document.querySelector("#identityScreen"),
  mission: document.querySelector("#missionScreen"),
  final: document.querySelector("#finalScreen"),
};

const ui = {
  enterButton: document.querySelector("#enterButton"),
  identityForm: document.querySelector("#identityForm"),
  realName: document.querySelector("#realName"),
  codeName: document.querySelector("#codeName"),
  roleValue: document.querySelector("#roleValue"),
  acceptValue: document.querySelector("#acceptValue"),
  acceptNo: document.querySelector("#acceptNo"),
  acceptYes: document.querySelector("#acceptYes"),
  returnPreview: document.querySelector("#returnPreview"),
  missionMessage: document.querySelector("#missionMessage"),
  finalMessage: document.querySelector("#finalMessage"),
  introCountdown: document.querySelector("#introCountdown"),
  meetingCountdown: document.querySelector("#meetingCountdown"),
  corruptionLevel: document.querySelector("#corruptionLevel"),
  formCorruption: document.querySelector("#formCorruption"),
  errorStack: document.querySelector("#errorStack"),
  subliminalFlash: document.querySelector("#subliminalFlash"),
  customCursor: document.querySelector("#customCursor"),
  openDossier: document.querySelector("#openDossier"),
  passwordDialog: document.querySelector("#passwordDialog"),
  dossierPassword: document.querySelector("#dossierPassword"),
  passwordFeedback: document.querySelector("#passwordFeedback"),
  tryPassword: document.querySelector("#tryPassword"),
  copyReport: document.querySelector("#copyReport"),
  purgeButton: document.querySelector("#purgeButton"),
  audioToggle: document.querySelector("#audioToggle"),
};

const state = {
  screen: "intro",
  selectedRole: "Ocultista",
  selectedAccept: "sim",
  audioStarted: false,
  muted: true,
  audio: null,
  latestReport: "",
};

const errorMessages = [
  "FALHA DE MEMÓRIA // setor infância ausente",
  "ACESSO NEGADO // administrador próximo",
  "REALIDADE CORROMPIDA // membrana instável",
  "ROOT WATCHER // rosto reconhecido",
  "CHECKSUM HUMANO // divergência detectada",
  "BUNKER LÓGICO // porta observando",
];

const flashes = [
  "<span>𐕣</span><strong>ADMINISTRADOR</strong><small>não olhe para a cadeira</small>",
  "<span>∅</span><strong>JARDIM DE INFÂNCIA</strong><small>o código ainda não foi escrito</small>",
  "<span>Δ</span><strong>TRONO DE OSSOS</strong><small>ciclo reinicia em silêncio</small>",
  "<span>☉</span><strong>CÚPULA DE MARFIM</strong><small>doze assinaturas apagadas</small>",
];

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[name].classList.add("active");
  state.screen = name;
}

function formatDuration(ms, includeDays = false) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value) => String(value).padStart(2, "0");

  if (includeDays) {
    return `${days}D ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${pad(minutes)}:${pad(seconds)}`;
}

const introDeadline = Date.now() + 9 * 60 * 1000;
const meetingDeadline = Date.now() + 6 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000 + 6 * 60 * 1000;

setInterval(() => {
  ui.introCountdown.textContent = formatDuration(introDeadline - Date.now());
  ui.meetingCountdown.textContent = formatDuration(meetingDeadline - Date.now(), true);
}, 500);

let corruption = 0;
setInterval(() => {
  corruption = Math.min(99, corruption + (Math.random() > 0.55 ? 1 : 0));
  ui.corruptionLevel.textContent = `${corruption}%`;
  ui.formCorruption.textContent = `${corruption}%`;
}, 1300);

function beginExperience() {
  startAudio();
  showScreen("identity");
  ui.realName.focus();
}

ui.enterButton.addEventListener("click", beginExperience);

window.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && state.screen === "intro") {
    event.preventDefault();
    beginExperience();
  }
});

document.querySelectorAll(".role-choice").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".role-choice").forEach((choice) => choice.classList.remove("selected"));
    button.classList.add("selected");
    state.selectedRole = button.dataset.role;
    ui.roleValue.value = state.selectedRole;
    updateReturnPreview();
    playKeyClick();
  });
});

ui.acceptYes.addEventListener("click", () => {
  state.selectedAccept = "sim";
  ui.acceptValue.value = "sim";
  ui.acceptYes.classList.add("selected");
  ui.acceptNo.classList.remove("selected");
  updateReturnPreview();
  playKeyClick();
});

ui.acceptNo.addEventListener("click", () => {
  state.selectedAccept = "nao";
  ui.acceptValue.value = "nao";
  ui.acceptNo.classList.add("selected");
  ui.acceptYes.classList.remove("selected");
  updateReturnPreview();
  showError("RECUSA REGISTRADA // cancelamento bloqueado por Cypher");
  playDeniedTone();
});

ui.realName.addEventListener("input", updateReturnPreview);
ui.codeName.addEventListener("input", updateReturnPreview);

function updateReturnPreview() {
  const codename = sanitizeCallsign(ui.codeName.value) || "AGENTE_DESCONHECIDO";
  const real = sanitizeCallsign(ui.realName.value) || "IDENTIDADE_PENDENTE";
  const accept = state.selectedAccept === "sim" ? "MISSÃO_ACEITA" : "RECUSA_RISCO_CRÍTICO";
  state.latestReport = `${codename} // ${real} // ${state.selectedRole.toUpperCase()} // ${accept}`;
  ui.returnPreview.textContent = state.latestReport;
}

function sanitizeCallsign(value) {
  return value.trim().replace(/\s+/g, "_").toUpperCase();
}

ui.identityForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (state.selectedAccept !== "sim") {
    showError("PROTOCOLO RECUSADO // sobrevivência estatisticamente improvável");
    return;
  }

  const form = new FormData(ui.identityForm);
  const codename = form.get("codeName").trim() || "SEM-NOME";
  const missionText = [
    `AGENTE ${codename.toUpperCase()}, SUA PRESENÇA É REQUERIDA.`,
    "A CÚPULA DE MARFIM FOI INVADIDA. O ADMINISTRADOR ESTÁ SE MOVENDO.",
    "O JARDIM DE INFÂNCIA FOI LOCALIZADO.",
    "SUA MISSÃO: INFILTRAR O BUNKER LÓGICO, RECUPERAR O FRAGMENTO DO CÓDIGO FONTE E CHEGAR AO TRONO DE OSSOS ANTES QUE O CICLO SE REINICIE.",
    "VOCÊ NÃO ESTÁ SOZINHO. OUTROS AGENTES FORAM CONVOCADOS.",
    "CONFIE APENAS EM CYPHER.",
  ].join("\n\n");

  showScreen("mission");
  ui.missionMessage.textContent = "";
  typeInto(ui.missionMessage, missionText, 18);
  showError("CREDENCIAIS ACEITAS // canal queimando");
});

function typeInto(element, text, speed = 22, onDone) {
  let index = 0;
  element.textContent = "";
  const timer = setInterval(() => {
    element.textContent += text[index] || "";
    if (text[index] && text[index] !== " ") {
      playKeyClick(0.018);
    }
    index += 1;
    if (index >= text.length) {
      clearInterval(timer);
      if (onDone) onDone();
    }
  }, speed);
}

ui.openDossier.addEventListener("click", () => {
  ui.passwordFeedback.textContent = "O arquivo está criptografado em camada tripla.";
  ui.passwordFeedback.classList.remove("denied");
  ui.dossierPassword.value = "";
  ui.passwordDialog.showModal();
  setTimeout(() => ui.dossierPassword.focus(), 60);
});

ui.tryPassword.addEventListener("click", () => {
  ui.passwordFeedback.textContent = "SENHA RECUSADA. A CHAVE SERÁ REVELADA DURANTE A CAMPANHA.";
  ui.passwordFeedback.classList.add("denied");
  showError("DECIFRAGEM FALHOU // Cypher manteve a chave");
  playDeniedTone();
});

ui.copyReport.addEventListener("click", async () => {
  updateReturnPreview();
  try {
    await navigator.clipboard.writeText(state.latestReport);
    showError("RETORNO COPIADO // envie ao mestre");
  } catch {
    showError("CLIPBOARD BLOQUEADO // copie a linha RETORNO");
  }
});

ui.purgeButton.addEventListener("click", () => {
  showScreen("final");
  const finalText = "A ORDEM PRECISA DE VOCÊ.\nA REALIDADE PRECISA DE VOCÊ.\nO ADMINISTRADOR NÃO PODE SABER QUE VOCÊ EXISTE.\nAPAGUE ESTA MENSAGEM APÓS LER.\nCYPHER ESTARÁ ESPERANDO.";
  typeInto(ui.finalMessage, finalText, 28, () => {
    setTimeout(() => {
      screens.final.classList.add("purging");
      setTimeout(() => document.body.classList.add("blackout"), 12500);
    }, 2200);
  });
});

function showError(message) {
  const toast = document.createElement("div");
  toast.className = "error-toast";
  toast.textContent = message || errorMessages[Math.floor(Math.random() * errorMessages.length)];
  ui.errorStack.append(toast);
  setTimeout(() => toast.remove(), 2500);
}

setInterval(() => {
  if (Math.random() > 0.44) {
    showError(errorMessages[Math.floor(Math.random() * errorMessages.length)]);
  }
}, 6400);

setInterval(() => {
  if (Math.random() > 0.5) {
    const html = flashes[Math.floor(Math.random() * flashes.length)];
    ui.subliminalFlash.innerHTML = html;
    ui.subliminalFlash.classList.remove("active");
    void ui.subliminalFlash.offsetWidth;
    ui.subliminalFlash.classList.add("active");
  }
}, 4200);

window.addEventListener("mousemove", (event) => {
  ui.customCursor.style.left = `${event.clientX}px`;
  ui.customCursor.style.top = `${event.clientY}px`;
});

setInterval(() => {
  const glyphs = ["_", "◉", "ᚱ", "∅"];
  ui.customCursor.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
}, 1800);

function setupMatrixRain() {
  const canvas = document.querySelector("#matrixCanvas");
  const ctx = canvas.getContext("2d");
  const chars = "010101{}[]<>/\\|#$%&@SANGUEMORTEΔΩЖ☉∅";
  let columns = 0;
  let drops = [];

  function resize() {
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * pixelRatio);
    canvas.height = Math.floor(window.innerHeight * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    columns = Math.ceil(window.innerWidth / 18);
    drops = Array.from({ length: columns }, () => Math.random() * window.innerHeight);
  }

  function draw() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.font = "16px Courier New, monospace";

    for (let i = 0; i < drops.length; i += 1) {
      const char = chars[Math.floor(Math.random() * chars.length)];
      const isRed = Math.random() > 0.965;
      ctx.fillStyle = isRed ? "rgba(255, 48, 77, 0.95)" : "rgba(127, 255, 233, 0.86)";
      ctx.fillText(char, i * 18, drops[i]);
      drops[i] += 18;

      if (drops[i] > window.innerHeight + Math.random() * 800) {
        drops[i] = 0;
      }
    }
  }

  window.addEventListener("resize", resize);
  resize();
  setInterval(draw, 54);
}

setupMatrixRain();

function startAudio() {
  if (state.audioStarted) {
    setMuted(false);
    return;
  }

  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    ui.audioToggle.textContent = "CANAL INDISPONÍVEL";
    return;
  }

  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0.16;
  master.connect(context.destination);

  const staticBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const output = staticBuffer.getChannelData(0);
  for (let i = 0; i < output.length; i += 1) {
    output[i] = Math.random() * 2 - 1;
  }

  const staticSource = context.createBufferSource();
  const staticGain = context.createGain();
  const staticFilter = context.createBiquadFilter();
  staticSource.buffer = staticBuffer;
  staticSource.loop = true;
  staticGain.gain.value = 0.028;
  staticFilter.type = "bandpass";
  staticFilter.frequency.value = 1200;
  staticSource.connect(staticFilter);
  staticFilter.connect(staticGain);
  staticGain.connect(master);
  staticSource.start();

  state.audio = {
    context,
    master,
    staticGain,
  };
  state.audioStarted = true;
  setMuted(false);
  scheduleHeartbeat();
  scheduleWhispers();
}

function setMuted(muted) {
  state.muted = muted;
  if (state.audio) {
    state.audio.master.gain.setTargetAtTime(muted ? 0 : 0.16, state.audio.context.currentTime, 0.04);
  }
  ui.audioToggle.textContent = muted ? "CANAL MUDO" : "CANAL ABERTO";
}

ui.audioToggle.addEventListener("click", () => {
  if (!state.audioStarted) {
    startAudio();
    return;
  }
  setMuted(!state.muted);
});

function playKeyClick(volume = 0.03) {
  if (!state.audioStarted || state.muted) return;
  const { context, master } = state.audio;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = "square";
  osc.frequency.value = 700 + Math.random() * 260;
  gain.gain.setValueAtTime(volume, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.035);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  osc.stop(context.currentTime + 0.035);
}

function playDeniedTone() {
  if (!state.audioStarted || state.muted) return;
  const { context, master } = state.audio;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(150, context.currentTime);
  osc.frequency.linearRampToValueAtTime(70, context.currentTime + 0.28);
  gain.gain.setValueAtTime(0.08, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.32);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  osc.stop(context.currentTime + 0.34);
}

function scheduleHeartbeat() {
  if (!state.audioStarted) return;
  const beat = () => {
    if (!state.muted) {
      const { context, master } = state.audio;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(58, context.currentTime);
      gain.gain.setValueAtTime(0.001, context.currentTime);
      gain.gain.linearRampToValueAtTime(0.09, context.currentTime + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.26);
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      osc.stop(context.currentTime + 0.28);
    }
    setTimeout(beat, 1300 + Math.random() * 900);
  };
  beat();
}

function scheduleWhispers() {
  if (!state.audioStarted) return;
  const whisper = () => {
    if (!state.muted) {
      const { context, master } = state.audio;
      const osc = context.createOscillator();
      const gain = context.createGain();
      const filter = context.createBiquadFilter();
      osc.type = "triangle";
      osc.frequency.value = 170 + Math.random() * 80;
      filter.type = "lowpass";
      filter.frequency.value = 420;
      gain.gain.setValueAtTime(0.001, context.currentTime);
      gain.gain.linearRampToValueAtTime(0.032, context.currentTime + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 1.4);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start();
      osc.stop(context.currentTime + 1.5);
    }
    setTimeout(whisper, 6200 + Math.random() * 7200);
  };
  whisper();
}

updateReturnPreview();
document.documentElement.dataset.appReady = "true";
