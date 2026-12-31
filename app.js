
let character = "fiko";
let language = "fa";

const $ = id => document.getElementById(id);

function choose(who) {
  character = who;

  $("fikoBtn").classList.toggle("selected", who === "fiko");
  $("hitaBtn").classList.toggle("selected", who === "hita");
  $("orb").classList.toggle("hita", who === "hita");

  $("characterName").textContent = who.toUpperCase();

  $("status").textContent = language === "fa"
    ? "آماده‌ام!"
    : "Hazırım!";

  const greeting = language === "fa"
    ? (who === "fiko"
      ? "سلام رفیق! فیکو آماده‌ست! 😎"
      : "سلام! هیتا اینجاست! 💜")
    : (who === "fiko"
      ? "Merhaba! FIKO hazır! 😎"
      : "Merhaba! HITA burada! 💜");

  addMessage(who.toUpperCase() + ": " + greeting, "ai-message");
}

$("fikoBtn").onclick = () => choose("fiko");
$("hitaBtn").onclick = () => choose("hita");

function detectLanguage(text) {
  return /[\u0600-\u06FF]/.test(text) ? "fa" : "tr";
}

function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = "message " + type;
  div.textContent = text;
  $("chat").appendChild(div);
  $("chat").scrollTop = $("chat").scrollHeight;
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    $("status").textContent = "پخش صدا پشتیبانی نمی‌شود";
    return;
  }

  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = language === "fa" ? "fa-IR" : "tr-TR";
  speech.rate = 1;
  speech.pitch = character === "hita" ? 1.2 : 0.85;

  const voices = speechSynthesis.getVoices();
  const voice = voices.find(v =>
    v.lang.toLowerCase().startsWith(language)
  );

  if (voice) speech.voice = voice;

  speechSynthesis.speak(speech);
}

function reply(text) {
  language = detectLanguage(text);

  let answer;

  if (language === "fa") {
    answer = character === "fiko"
      ? "داداش! 😂 سؤال خوبیه! من فیکوام، رک و باهوش و اهل شوخی!"
      : "عه! 😄 من هیتام! بگو ببینم چه خبره؟";
  } else {
    answer = character === "fiko"
      ? "Kardeşim! 😂 Güzel soru! Ben FIKO, zeki ve şakacıyım!"
      : "Merhaba! 😄 Ben HITA! Anlat bakalım, ne oldu?";
  }

  $("status").textContent =
    language === "fa" ? "در حال صحبت..." : "Konuşuyorum...";

  addMessage(character.toUpperCase() + ": " + answer, "ai-message");
  speak(answer);
}

function sendMessage() {
  const text = $("message").value.trim();
  if (!text) return;

  addMessage(text, "user-message");
  $("message").value = "";
  reply(text);
}

$("sendBtn").onclick = sendMessage;

$("message").addEventListener("keydown", e => {
  if (e.key === "Enter") sendMessage();
});

$("micBtn").onclick = listen;

function listen() {
  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!Recognition) {
    alert("تشخیص صدا پشتیبانی نمی‌شود. / Ses tanıma desteklenmiyor.");
    return;
  }

  const recognition = new Recognition();

  recognition.lang =
    language === "fa" ? "fa-IR" : "tr-TR";

  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    $("orb").classList.add("listening");
    $("status").textContent =
      language === "fa" ? "دارم گوش می‌دم..." : "Dinliyorum...";
  };

  recognition.onresult = event => {
    const text = event.results[0][0].transcript;
    language = detectLanguage(text);
    $("message").value = text;
    sendMessage();
  };

  recognition.onerror = event => {
    $("status").textContent = "خطای میکروفون: " + event.error;
  };

  recognition.onend = () => {
    $("orb").classList.remove("listening");
    $("status").textContent =
      language === "fa" ? "آماده‌ام!" : "Hazırım!";
  };

  recognition.start();
}

$("languageBtn").onclick = () => {
  language = language === "fa" ? "tr" : "fa";

  document.documentElement.lang = language;
  document.documentElement.dir =
    language === "fa" ? "rtl" : "ltr";

  $("message").placeholder =
    language === "fa" ? "پیامت رو بنویس..." : "Mesajını yaz...";

  $("status").textContent =
    language === "fa" ? "آماده‌ام!" : "Hazırım!";
};

$("clearBtn").onclick = () => {
  $("chat").innerHTML = "";
};

if ("speechSynthesis" in window) {
  speechSynthesis.getVoices();
}
