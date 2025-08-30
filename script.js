function getText(key) {
  return languageTexts[currentLang][key];
}

function getLanguageOptions() {
  return Array.from(document.querySelectorAll('.languageOption'));
}

function speak(text, rate = 1) {
  if (narratorEnabled) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = languageTexts[currentLang].lang;
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  }
}

function fadeOutBeat() {
  const fadeInterval = setInterval(() => {
    beatAudio.volume = Math.max(0, beatAudio.volume - 0.01);
    if (beatAudio.volume <= 0) {
      clearInterval(fadeInterval);
      beatAudio.pause();
    }
  }, 20);
}

const landingPage = document.getElementById('landingPage');
const testPage = document.getElementById('testPage');
const landingHeading = document.getElementById('landingHeading');
const landingInstructions = document.getElementById('landingInstructions');
const languageMenu = document.getElementById('languageMenu');
const languageList = document.getElementById('languageList');
const languageMenuHeading = document.getElementById('languageMenuHeading');
const languageMenuInstructionsDisplay = document.getElementById('languageMenuInstructionsDisplay');
const testHeading = document.getElementById('testHeading');
const testInstructions = document.getElementById('testInstructions');
const resultDiv = document.getElementById('result');
const beatAudio = document.getElementById('beatAudio');
const narratorToggle = document.getElementById('narratorToggle');
const narratorLabelElement = document.getElementById('narratorText');
const narratorToggleContainerElement = document.getElementById('narratorToggleContainer');
const startTestButton = document.getElementById('startTestButton');
const languageButton = document.getElementById('languageButton');
const backButton = document.getElementById('backButton');
const retryButton = document.getElementById('retryButton');
const backToMainButton = document.getElementById('backToMainButton');
const setLanguageButton = document.getElementById('setLanguageButton');
const pulseElement = document.getElementById('pulse');

let selectedLanguageIndex = 0;
let currentLang = 'en';
let state = "landing";
let preTestPressCount = 0;
let testPressCount = 0;
let totalScore = 0;
let lastTestTimestamp = 0;
let pressDetails = [];
let narratorEnabled = true;
beatAudio.playbackRate = 120 / 136;

narratorToggle.addEventListener('change', () => { narratorEnabled = narratorToggle.checked; });

window.addEventListener('load', () => {
  applyTexts();
  speak(getText("landingInstructions"));
  narratorToggleContainerElement.style.display = "block";
});

window.addEventListener('keydown', (event) => {
  window.speechSynthesis.cancel();
  if (state === "landing") {
    handleLandingKey(event);
  } else if (state === "language-menu") {
    handleLanguageMenuKey(event);
  } else if (state === "test-pre") {
    handleTestPreKey(event);
  } else if (state === "test") {
    handleTestKey(event);
  } else if (state === "test-ended") {
    handleTestEndedKey(event);
  }
});

startTestButton.addEventListener('click', startTestPage);
languageButton.addEventListener('click', openLanguageMenu);
backButton.addEventListener('click', closeLanguageMenu);
retryButton.addEventListener('click', retryTest);
backToMainButton.addEventListener('click', backToMainMenu);

setLanguageButton.addEventListener('click', () => {
  const options = getLanguageOptions();
  const newLang = options[selectedLanguageIndex].getAttribute("data-lang");
  currentLang = newLang;
  closeLanguageMenu();
  applyTexts(); 
  const announcement = languageTexts[currentLang].languageSetAnnouncement.replace("{languageName}", languageTexts[currentLang].languageNames[currentLang]);
  setTimeout(() => speak(announcement), 50);
});



function updateLanguageSelection(announce = false) {
  const options = getLanguageOptions();
  options.forEach((option, index) => {
    option.style.backgroundColor = (index === selectedLanguageIndex) ? "#ccc" : "";
    if (index === selectedLanguageIndex && announce) {
      speak(option.textContent);
    }
  });
}

function generateLanguageList() {
  languageList.innerHTML = "";
  const entries = Object.entries(languageTexts[currentLang].languageNames);
  entries.sort((a, b) => a[1].localeCompare(b[1]));
  entries.forEach(([langCode, displayName], index) => {
    const li = document.createElement("li");
    li.classList.add("languageOption");
    li.setAttribute("data-lang", langCode);
    li.textContent = displayName;
    li.addEventListener("click", () => {
      selectedLanguageIndex = index;
      updateLanguageSelection(true);
    });
    languageList.appendChild(li);
  });
  updateLanguageSelection();
}

function openLanguageMenu() {
  languageMenu.classList.remove("hidden");
  state = "language-menu";
  selectedLanguageIndex = 0;
  generateLanguageList();
  applyTexts();
  speak(getText("languageMenuInstructions"));
}

function closeLanguageMenu() {
  window.speechSynthesis.cancel();
  languageMenu.classList.add("hidden");
  state = "landing";
}



function applyTexts() {
  landingHeading.textContent = getText("landingHeading");
  landingInstructions.textContent = getText("landingInstructions");
  languageMenuHeading.textContent = getText("languageMenuHeading");
  languageMenuInstructionsDisplay.textContent = getText("languageMenuInstructions");
  narratorLabelElement.textContent = getText("narratorLabel");
  startTestButton.textContent = getText("startTestButtonText");
  languageButton.textContent = getText("languageButtonText");
  backButton.textContent = getText("backButtonText");
  retryButton.textContent = getText("retryButtonText");
  backToMainButton.textContent = getText("backToMainButtonText");
  setLanguageButton.textContent = getText("setLanguageButtonText");
  testInstructions.textContent = getText("testInstructionsPre");

  getLanguageOptions().forEach(option => {
    const code = option.getAttribute("data-lang");
    option.textContent = languageTexts[currentLang].languageNames[code];
  });  
}

function startTestPage() {
  landingPage.classList.add("hidden");
  testInstructions.classList.remove('hidden');
  testPage.classList.remove("hidden");
  testHeading.textContent = getText("testInProgressHeading");
  state = "test-pre";
  preTestPressCount = 0;
  testPressCount = 0;
  totalScore = 0;
  pressDetails = [];
  resultDiv.innerHTML = "";
  resultDiv.classList.add("hidden");
  beatAudio.volume = 1;
  beatAudio.currentTime = 0;
  beatAudio.play();
  testInstructions.textContent = getText("testInstructionsPre");
  speak(getText("testInstructionsPre"));
  narratorToggleContainerElement.style.display = "none";
}

function handleLandingKey(event) {
  if (event.key === "Enter") {
    startTestPage();
  } else if (event.key.toLowerCase() === "l") {
    openLanguageMenu();
  }
}

function handleLanguageMenuKey(event) {
  const options = getLanguageOptions();
  if (event.key === "ArrowUp") {
    selectedLanguageIndex = (selectedLanguageIndex - 1 + options.length) % options.length;
    updateLanguageSelection(true);
  } else if (event.key === "ArrowDown") {
    selectedLanguageIndex = (selectedLanguageIndex + 1) % options.length;
    updateLanguageSelection(true);
  } else if (event.key === "ArrowRight") {
    const newLang = options[selectedLanguageIndex].getAttribute("data-lang");
    currentLang = newLang;
    const langName = languageTexts[currentLang].languageNames[newLang];
    const announcement = getText("languageSetAnnouncement").replace("{languageName}", langName);
    closeLanguageMenu();
    applyTexts();
    setTimeout(() => speak(announcement), 100);
  } else if (event.key === "ArrowLeft") {
    closeLanguageMenu();
  }
}

function handleTestPreKey(event) {
  if (event.key === " ") {
    pulseElement.classList.remove('animate');
    void pulseElement.offsetWidth;
    pulseElement.classList.add('animate');

    preTestPressCount++;
    if (preTestPressCount === 13) {
      speak(getText("countdownThree"), 3);
    } else if (preTestPressCount === 14) {
      speak(getText("countdownTwo"), 3);
    } else if (preTestPressCount === 15) {
      speak(getText("countdownOne"), 3);
    } else if (preTestPressCount === 16) {
      speak(getText("countdownStart"), 3);
      fadeOutBeat();
      state = "test";
      lastTestTimestamp = performance.now();
    }
  }
}

function handleTestKey(event) {
  if (event.key === " ") {
    pulseElement.classList.remove('animate');
    void pulseElement.offsetWidth;
    pulseElement.classList.add('animate');

    const currentTime = performance.now();
    const interval = currentTime - lastTestTimestamp;
    lastTestTimestamp = currentTime;
    const diff = interval - 480;
    const offsetVal = Math.abs(diff);
    const offsetStr = diff > 0 ? "+" + offsetVal.toFixed(1) + " ms" : (diff < 0 ? "-" + offsetVal.toFixed(1) + " ms" : "0 ms");
    let points = 0;
    if (offsetVal < 500) {
      points = Math.max(50 - Math.round(offsetVal * 0.1), 0);
    }
    totalScore += points;
    testPressCount++;
    pressDetails.push({ press: testPressCount, offset: offsetStr, points: points });
    if (testPressCount === 17) {
      speak(getText("countdownThree"), 3);
    } else if (testPressCount === 18) {
      speak(getText("countdownTwo"), 3);
    } else if (testPressCount === 19) {
      speak(getText("countdownOne"), 3);
    } else if (testPressCount === 20) {
      state = "test-ended";
      showResult();
    }
  }
}

function handleTestEndedKey(event) {
  if (event.key.toLowerCase() === "r") {
    retryTest();
  } else if (event.key === "Enter") {
    backToMainMenu();
  }
}

function retryTest() {
  testInstructions.classList.remove('hidden');
  resultDiv.classList.add("hidden");
  testHeading.textContent = getText("testInProgressHeading");
  state = "test-pre";
  preTestPressCount = 0;
  testPressCount = 0;
  totalScore = 0;
  pressDetails = [];
  beatAudio.volume = 1;
  beatAudio.currentTime = 0;
  beatAudio.play();
  testInstructions.textContent = getText("testInstructionsPre");
  speak(getText("testInstructionsPre"));
}

function backToMainMenu() {
  testPage.classList.add("hidden");
  landingPage.classList.remove("hidden");
  state = "landing";
  speak(getText("landingInstructions"));
  narratorToggleContainerElement.style.display = "block";
}

function showResult() {
  testInstructions.classList.add('hidden');
  testHeading.textContent = getText("testEndedHeading");
  pulseElement.classList.remove('animate');

  const percentage = Math.round((totalScore / 1000) * 100);
  let tableHTML = "<table>";
  tableHTML += "<thead><tr><th>" + getText("resultTablePress") + "</th><th>" + getText("resultTableOffset") + "</th><th>" + getText("resultTablePoints") + "</th></tr></thead>";
  tableHTML += "<tbody>";
  pressDetails.forEach((item, index) => {
    tableHTML += `<tr><td>${index + 1}</td><td>${item.offset}</td><td>${item.points}</td></tr>`;
  });
  tableHTML += "</tbody></table>";
  const announcement = getText("resultAnnouncement").replace("{percentage}", percentage);
  tableHTML += `<p>${announcement}</p>`;
  
  resultDiv.innerHTML = tableHTML;
  resultDiv.appendChild(retryButton);
  resultDiv.appendChild(backToMainButton);
  resultDiv.classList.remove("hidden");
  speak(announcement);
}