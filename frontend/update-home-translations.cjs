const fs = require("fs");
const path = require("path");

const homePath = path.join("src", "pages", "Home.jsx");

const replacements = [
  [
    "<span>Smart Emergency Reporting & Location Sharing</span>",
    '<span>{t("smartEmergencyReporting")}</span>'
  ],
  [
    "<span>Emergency Monitoring</span>",
    '<span>{t("emergencyMonitoring")}</span>'
  ],
  [
    "LIVE",
    '{t("liveLabel")}'
  ],
  [
    "<span>Location sharing support</span>",
    '<span>{t("locationSharingSupport")}</span>'
  ],
  [
    "<span>Emergency Assistance Platform</span>",
    '<span>{t("emergencyAssistancePlatform")}</span>'
  ],
  [
    '<span className="astra-section-label">EMERGENCY SERVICES</span>',
    '<span className="astra-section-label">{t("emergencyServicesLabel")}</span>'
  ],
  [
    '<span className="astra-section-label">ABOUT ASTRAAID</span>',
    '<span className="astra-section-label">{t("aboutAstraAidLabel")}</span>'
  ],
  [
    "Designed to make emergency reporting simpler and more accessible.",
    '{t("designedAccessible")}'
  ],
  [
    "<strong>Platform Features</strong>",
    '<strong>{t("platformFeatures")}</strong>'
  ],
  [
    '<span className="astra-section-label">SIMPLE PROCESS</span>',
    '<span className="astra-section-label">{t("simpleProcess")}</span>'
  ],
  [
    '<span className="astra-safety-label">YOUR SAFETY MATTERS</span>',
    '<span className="astra-safety-label">{t("safetyMatters")}</span>'
  ]
];

let home = fs.readFileSync(homePath, "utf8");

fs.copyFileSync(homePath, homePath + ".backup");

for (const [oldText, newText] of replacements) {
  if (!home.includes(oldText)) {
    console.log("Already changed or not found:", oldText);
    continue;
  }

  home = home.replace(oldText, newText);
}

fs.writeFileSync(homePath, home, "utf8");

const translations = {
  en: {
    smartEmergencyReporting: "Smart Emergency Reporting & Location Sharing",
    emergencyMonitoring: "Emergency Monitoring",
    liveLabel: "LIVE",
    locationSharingSupport: "Location sharing support",
    emergencyAssistancePlatform: "Emergency Assistance Platform",
    emergencyServicesLabel: "EMERGENCY SERVICES",
    aboutAstraAidLabel: "ABOUT ASTRAAID",
    designedAccessible: "Designed to make emergency reporting simpler and more accessible.",
    platformFeatures: "Platform Features",
    simpleProcess: "SIMPLE PROCESS",
    safetyMatters: "YOUR SAFETY MATTERS"
  },

  kn: {
    smartEmergencyReporting: "ಸ್ಮಾರ್ಟ್ ತುರ್ತು ವರದಿ ಮತ್ತು ಸ್ಥಳ ಹಂಚಿಕೆ",
    emergencyMonitoring: "ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳ ಮೇಲ್ವಿಚಾರಣೆ",
    liveLabel: "ನೇರ ಪ್ರಸಾರ",
    locationSharingSupport: "ಸ್ಥಳ ಹಂಚಿಕೆ ಸೌಲಭ್ಯ",
    emergencyAssistancePlatform: "ತುರ್ತು ಸಹಾಯ ವೇದಿಕೆ",
    emergencyServicesLabel: "ತುರ್ತು ಸೇವೆಗಳು",
    aboutAstraAidLabel: "ASTRAAID ಬಗ್ಗೆ",
    designedAccessible: "ತುರ್ತು ವರದಿಯನ್ನು ಸರಳ ಮತ್ತು ಸುಲಭವಾಗಿ ಲಭ್ಯವಾಗುವಂತೆ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ.",
    platformFeatures: "ವೇದಿಕೆಯ ವೈಶಿಷ್ಟ್ಯಗಳು",
    simpleProcess: "ಸರಳ ಪ್ರಕ್ರಿಯೆ",
    safetyMatters: "ನಿಮ್ಮ ಸುರಕ್ಷತೆ ಮುಖ್ಯ"
  },

  hi: {
    smartEmergencyReporting: "स्मार्ट आपातकालीन रिपोर्टिंग और स्थान साझा करना",
    emergencyMonitoring: "आपातकालीन निगरानी",
    liveLabel: "लाइव",
    locationSharingSupport: "स्थान साझा करने की सुविधा",
    emergencyAssistancePlatform: "आपातकालीन सहायता मंच",
    emergencyServicesLabel: "आपातकालीन सेवाएँ",
    aboutAstraAidLabel: "ASTRAAID के बारे में",
    designedAccessible: "आपातकालीन रिपोर्टिंग को सरल और अधिक सुलभ बनाने के लिए डिज़ाइन किया गया है।",
    platformFeatures: "प्लेटफ़ॉर्म की विशेषताएँ",
    simpleProcess: "सरल प्रक्रिया",
    safetyMatters: "आपकी सुरक्षा महत्वपूर्ण है"
  },

  ml: {
    smartEmergencyReporting: "സ്മാർട്ട് അടിയന്തര റിപ്പോർട്ടിംഗും ലൊക്കേഷൻ പങ്കിടലും",
    emergencyMonitoring: "അടിയന്തര നിരീക്ഷണം",
    liveLabel: "തത്സമയം",
    locationSharingSupport: "ലൊക്കേഷൻ പങ്കിടൽ സൗകര്യം",
    emergencyAssistancePlatform: "അടിയന്തര സഹായ പ്ലാറ്റ്ഫോം",
    emergencyServicesLabel: "അടിയന്തര സേവനങ്ങൾ",
    aboutAstraAidLabel: "ASTRAAID-നെ കുറിച്ച്",
    designedAccessible: "അടിയന്തര റിപ്പോർട്ടിംഗ് കൂടുതൽ ലളിതവും എളുപ്പത്തിൽ ലഭ്യമാകുന്നതുമാക്കാൻ രൂപകൽപ്പന ചെയ്തിരിക്കുന്നു.",
    platformFeatures: "പ്ലാറ്റ്ഫോമിന്റെ സവിശേഷതകൾ",
    simpleProcess: "ലളിതമായ നടപടിക്രമം",
    safetyMatters: "നിങ്ങളുടെ സുരക്ഷ പ്രധാനമാണ്"
  },

  ta: {
    smartEmergencyReporting: "ஸ்மார்ட் அவசரநிலைப் புகாரளித்தல் மற்றும் இருப்பிடப் பகிர்வு",
    emergencyMonitoring: "அவசரநிலை கண்காணிப்பு",
    liveLabel: "நேரலை",
    locationSharingSupport: "இருப்பிடப் பகிர்வு வசதி",
    emergencyAssistancePlatform: "அவசர உதவி தளம்",
    emergencyServicesLabel: "அவசர சேவைகள்",
    aboutAstraAidLabel: "ASTRAAID பற்றி",
    designedAccessible: "அவசரநிலைப் புகாரளிப்பை எளிமையாகவும் எளிதில் அணுகக்கூடியதாகவும் மாற்ற வடிவமைக்கப்பட்டுள்ளது.",
    platformFeatures: "தளத்தின் அம்சங்கள்",
    simpleProcess: "எளிய செயல்முறை",
    safetyMatters: "உங்கள் பாதுகாப்பு முக்கியம்"
  },

  te: {
    smartEmergencyReporting: "స్మార్ట్ అత్యవసర నివేదిక మరియు ప్రదేశ భాగస్వామ్యం",
    emergencyMonitoring: "అత్యవసర పర్యవేక్షణ",
    liveLabel: "ప్రత్యక్షం",
    locationSharingSupport: "ప్రదేశాన్ని పంచుకునే సదుపాయం",
    emergencyAssistancePlatform: "అత్యవసర సహాయ వేదిక",
    emergencyServicesLabel: "అత్యవసర సేవలు",
    aboutAstraAidLabel: "ASTRAAID గురించి",
    designedAccessible: "అత్యవసర నివేదికను సులభంగా మరియు అందరికీ అందుబాటులో ఉండేలా రూపొందించబడింది.",
    platformFeatures: "వేదిక లక్షణాలు",
    simpleProcess: "సులభమైన విధానం",
    safetyMatters: "మీ భద్రత ముఖ్యం"
  }
};

for (const [language, values] of Object.entries(translations)) {
  const filePath = path.join("src", "locales", language + ".json");

  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

  Object.assign(data, values);

  fs.copyFileSync(filePath, filePath + ".backup");

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");

  console.log("Updated:", filePath);
}

console.log("\nAstraAid landing page translations updated successfully!");
