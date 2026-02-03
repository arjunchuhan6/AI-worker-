const camera = document.getElementById("camera");
const cameraStatus = document.getElementById("cameraStatus");
const clientText = document.getElementById("clientText");
const aiText = document.getElementById("aiText");
const speechStatus = document.getElementById("speechStatus");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const speechToggle = document.getElementById("speechToggle");
const avatar = document.getElementById("avatar");

let recognition;
let isListening = false;
let speakingTimer;

const responses = [
  {
    match: ["hello", "hi", "namaste"],
    reply: "Namaste! Aap kaise ho? Main aapki madad ke liye yahan hoon.",
  },
  {
    match: ["kaise ho", "how are you"],
    reply: "Main ek AI hoon, hamesha ready. Aap batao, aapko kis cheez ki madad chahiye?",
  },
  {
    match: ["camera", "dekh", "see"],
    reply: "Haan, camera se video aa raha hai. Main aapko screen par dekh raha hoon.",
  },
  {
    match: ["help", "madad"],
    reply: "Bilkul! Aap apni requirement short me batao. Main steps suggest kar dunga.",
  },
  {
    match: ["bye", "alvida"],
    reply: "Alvida! Kabhi bhi zarurat ho, wapas aaiye.",
  },
];

function setSpeechStatus(message) {
  speechStatus.textContent = `Speech: ${message}`;
}

function setAvatarTalking(isTalking) {
  avatar.classList.toggle("talking", isTalking);
}

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });
    camera.srcObject = stream;
    cameraStatus.textContent = "Camera: streaming";
  } catch (error) {
    cameraStatus.textContent = "Camera: access denied";
    console.error(error);
  }
}

function stopCamera() {
  const stream = camera.srcObject;
  if (!stream) return;
  stream.getTracks().forEach((track) => track.stop());
  camera.srcObject = null;
  cameraStatus.textContent = "Camera: stopped";
}

function setupRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setSpeechStatus("not supported in this browser");
    return null;
  }

  const recognitionInstance = new SpeechRecognition();
  recognitionInstance.lang = "hi-IN";
  recognitionInstance.interimResults = true;
  recognitionInstance.continuous = true;

  recognitionInstance.onstart = () => {
    setSpeechStatus("listening");
  };

  recognitionInstance.onend = () => {
    if (isListening) {
      recognitionInstance.start();
    } else {
      setSpeechStatus("idle");
    }
  };

  recognitionInstance.onerror = (event) => {
    setSpeechStatus(`error: ${event.error}`);
  };

  recognitionInstance.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map((result) => result[0].transcript)
      .join("")
      .trim();

    if (!transcript) return;

    clientText.textContent = transcript;

    if (event.results[event.results.length - 1].isFinal) {
      respondToClient(transcript);
    }
  };

  return recognitionInstance;
}

function getReply(message) {
  const normalized = message.toLowerCase();
  const matched = responses.find((entry) =>
    entry.match.some((word) => normalized.includes(word))
  );
  if (matched) return matched.reply;

  return "Main samajh raha hoon. Kya aap apna sawaal thoda aur clear kar sakte hain?";
}

function respondToClient(message) {
  const reply = getReply(message);
  aiText.textContent = reply;

  if (!speechToggle.checked) return;

  const utterance = new SpeechSynthesisUtterance(reply);
  utterance.lang = "hi-IN";
  utterance.onstart = () => setAvatarTalking(true);
  utterance.onend = () => setAvatarTalking(false);

  clearTimeout(speakingTimer);
  setAvatarTalking(true);
  speakingTimer = setTimeout(() => setAvatarTalking(false), 1400);

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

startBtn.addEventListener("click", async () => {
  startBtn.disabled = true;
  stopBtn.disabled = false;
  isListening = true;

  await startCamera();

  recognition = recognition || setupRecognition();
  if (recognition) {
    recognition.start();
  }
});

stopBtn.addEventListener("click", () => {
  stopBtn.disabled = true;
  startBtn.disabled = false;
  isListening = false;

  stopCamera();
  if (recognition) {
    recognition.stop();
  }
  setAvatarTalking(false);
});
