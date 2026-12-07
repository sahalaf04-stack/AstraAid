const fs = require("fs");
const path = require("path");

const localeDir = path.join("src", "locales");

const replacements = [
  ['<strong>Emergency assistance</strong>', '<strong>{t("emergencyAssistance")}</strong>'],
  ['EMERGENCY RESPONSE', '{t("emergencyResponse")}'],
  ['Emergency SOS', '{t("emergencySOS")}'],
  ['Select the emergency category to request assistance.', '{t("sosCategoryPrompt")}'],
  ['READY', '{t("readyStatus")}'],
  ['<span>ACTIVATE SOS</span>', '<span>{t("activateSOS")}</span>'],
  ['<span>HANDS-FREE EMERGENCY</span>', '<span>{t("handsFreeEmergency")}</span>'],
  ['<h2>Voice SOS</h2>', '<h2>{t("voiceSOS")}</h2>'],
  ['<p>Use voice commands to request emergency assistance.</p>', '<p>{t("voiceSOSDescription")}</p>'],
  ['<h2>Nearby Emergency Services</h2>', '<h2>{t("nearbyEmergencyServices")}</h2>'],
  ['<p>Find essential emergency assistance around you.</p>', '<p>{t("nearbyServicesSubtitle")}</p>'],
  ['<p>Your registered information</p>', '<p>{t("registeredInformation")}</p>'],
  ['<small>Email address</small>', '<small>{t("emailAddress")}</small>'],
  ['<small>Phone number</small>', '<small>{t("phoneNumber")}</small>'],
  ['<small>Residential address</small>', '<small>{t("residentialAddress")}</small>'],
  ['            Edit Profile', '            {t("editProfile")}']
];

const dashboardPath = path.join("src", "pages", "UserDashboard.jsx");
let dashboard = fs.readFileSync(dashboardPath, "utf8");

for (const [oldText, newText] of replacements) {
  if (!dashboard.includes(oldText)) {
    console.log("Not found (possibly already translated):", oldText);
  } else {
    dashboard = dashboard.replace(oldText, newText);
    console.log("Updated:", oldText.replace(/\s+/g, " ").trim());
  }
}

fs.writeFileSync(dashboardPath, dashboard, "utf8");

const translations = {
  en: {
    emergencyAssistance: "Emergency assistance",
    emergencyResponse: "EMERGENCY RESPONSE",
    emergencySOS: "Emergency SOS",
    sosCategoryPrompt: "Select the emergency category to request assistance.",
    readyStatus: "READY",
    activateSOS: "ACTIVATE SOS",
    handsFreeEmergency: "HANDS-FREE EMERGENCY",
    voiceSOS: "Voice SOS",
    voiceSOSDescription: "Use voice commands to request emergency assistance.",
    nearbyServicesSubtitle: "Find essential emergency assistance around you.",
    registeredInformation: "Your registered information"
  },
  kn: {
    emergencyAssistance: "ತುರ್ತು ಸಹಾಯ",
    emergencyResponse: "ತುರ್ತು ಪ್ರತಿಕ್ರಿಯೆ",
    emergencySOS: "ತುರ್ತು SOS",
    sosCategoryPrompt: "ಸಹಾಯವನ್ನು ಪಡೆಯಲು ತುರ್ತು ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    readyStatus: "ಸಿದ್ಧವಾಗಿದೆ",
    activateSOS: "SOS ಸಕ್ರಿಯಗೊಳಿಸಿ",
    handsFreeEmergency: "ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ತುರ್ತು ಸೇವೆ",
    voiceSOS: "ಧ್ವನಿ SOS",
    voiceSOSDescription: "ತುರ್ತು ಸಹಾಯಕ್ಕಾಗಿ ಧ್ವನಿ ಆಜ್ಞೆಗಳನ್ನು ಬಳಸಿ.",
    nearbyServicesSubtitle: "ನಿಮ್ಮ ಸುತ್ತಮುತ್ತಲಿನ ಅಗತ್ಯ ತುರ್ತು ಸಹಾಯವನ್ನು ಹುಡುಕಿ.",
    registeredInformation: "ನಿಮ್ಮ ನೋಂದಾಯಿತ ಮಾಹಿತಿ"
  },
  hi: {
    emergencyAssistance: "आपातकालीन सहायता",
    emergencyResponse: "आपातकालीन प्रतिक्रिया",
    emergencySOS: "आपातकालीन SOS",
    sosCategoryPrompt: "सहायता पाने के लिए आपातकालीन श्रेणी चुनें।",
    readyStatus: "तैयार",
    activateSOS: "SOS सक्रिय करें",
    handsFreeEmergency: "हैंड्स-फ्री आपातकालीन सेवा",
    voiceSOS: "वॉइस SOS",
    voiceSOSDescription: "आपातकालीन सहायता के लिए वॉइस कमांड का उपयोग करें।",
    nearbyServicesSubtitle: "अपने आसपास आवश्यक आपातकालीन सहायता खोजें।",
    registeredInformation: "आपकी पंजीकृत जानकारी"
  },
  ml: {
    emergencyAssistance: "അടിയന്തര സഹായം",
    emergencyResponse: "അടിയന്തര പ്രതികരണം",
    emergencySOS: "അടിയന്തര SOS",
    sosCategoryPrompt: "സഹായം അഭ്യർത്ഥിക്കാൻ അടിയന്തര വിഭാഗം തിരഞ്ഞെടുക്കുക.",
    readyStatus: "തയ്യാർ",
    activateSOS: "SOS സജീവമാക്കുക",
    handsFreeEmergency: "ഹാൻഡ്സ്-ഫ്രീ അടിയന്തര സേവനം",
    voiceSOS: "വോയ്സ് SOS",
    voiceSOSDescription: "അടിയന്തര സഹായത്തിനായി ശബ്ദ നിർദ്ദേശങ്ങൾ ഉപയോഗിക്കുക.",
    nearbyServicesSubtitle: "നിങ്ങളുടെ സമീപത്തുള്ള ആവശ്യമായ അടിയന്തര സഹായം കണ്ടെത്തുക.",
    registeredInformation: "നിങ്ങളുടെ രജിസ്റ്റർ ചെയ്ത വിവരങ്ങൾ"
  },
  ta: {
    emergencyAssistance: "அவசர உதவி",
    emergencyResponse: "அவசர நடவடிக்கை",
    emergencySOS: "அவசர SOS",
    sosCategoryPrompt: "உதவி பெற அவசரப் பிரிவைத் தேர்ந்தெடுக்கவும்.",
    readyStatus: "தயார்",
    activateSOS: "SOS செயல்படுத்து",
    handsFreeEmergency: "கைகளின்றி அவசர உதவி",
    voiceSOS: "குரல் SOS",
    voiceSOSDescription: "அவசர உதவிக்கு குரல் கட்டளைகளைப் பயன்படுத்தவும்.",
    nearbyServicesSubtitle: "உங்களைச் சுற்றியுள்ள அவசர உதவிகளைக் கண்டறியவும்.",
    registeredInformation: "உங்கள் பதிவு செய்யப்பட்ட தகவல்கள்"
  },
  te: {
    emergencyAssistance: "అత్యవసర సహాయం",
    emergencyResponse: "అత్యవసర స్పందన",
    emergencySOS: "అత్యవసర SOS",
    sosCategoryPrompt: "సహాయం పొందడానికి అత్యవసర విభాగాన్ని ఎంచుకోండి.",
    readyStatus: "సిద్ధంగా ఉంది",
    activateSOS: "SOS ప్రారంభించండి",
    handsFreeEmergency: "హ్యాండ్స్-ఫ్రీ అత్యవసర సేవ",
    voiceSOS: "వాయిస్ SOS",
    voiceSOSDescription: "అత్యవసర సహాయం కోసం వాయిస్ ఆదేశాలను ఉపయోగించండి.",
    nearbyServicesSubtitle: "మీ చుట్టూ ఉన్న అత్యవసర సహాయ సేవలను కనుగొనండి.",
    registeredInformation: "మీరు నమోదు చేసిన సమాచారం"
  }
};

for (const [lang, values] of Object.entries(translations)) {
  const file = path.join(localeDir, `${lang}.json`);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));

  Object.assign(data, values);

  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`${lang}.json translations updated.`);
}

console.log("\nAstraAid dashboard translations completed!");
