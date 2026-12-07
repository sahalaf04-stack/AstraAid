const fs = require("fs");
const path = require("path");

const file = "src/pages/Login.jsx";
let code = fs.readFileSync(file, "utf8");

fs.copyFileSync(file, file + ".backup");

const replacements = [
  ["ASTRAAID SECURITY", '{t("astraAidSecurity")}'],
  [
    `Your safety.
            <br />
            Our priority.`,
    `{t("yourSafety")}
            <br />
            {t("ourPriority")}`
  ],
  [
    `Access your AstraAid account to report emergencies,
            share your location and stay connected.`,
    '{t("loginPanelDescription")}'
  ],
  ["<span>Emergency Support</span>", '<span>{t("emergencySupport")}</span>'],
  ["<span>GPS Location</span>", '<span>{t("gpsLocation")}</span>'],
  ["<span>Quick Response</span>", '<span>{t("quickResponse")}</span>'],
  ["Secure Account Access", '{t("secureAccountAccess")}'],
  ["WELCOME BACK", '{t("welcomeBack")}'],
  ['placeholder="Enter your email address"', 'placeholder={t("enterEmailPlaceholder")}'],
  ['placeholder="Enter your password"', 'placeholder={t("enterPasswordPlaceholder")}'],
  ["Please wait...", '{t("pleaseWait")}'],
  ["<span>OR</span>", '<span>{t("orLabel")}</span>'],
  ["Your account access is protected.", '{t("accountAccessProtected")}']
];

for (const [oldText, newText] of replacements) {
  if (code.includes(oldText)) {
    code = code.replace(oldText, newText);
    console.log("Updated:", oldText.split("\n")[0]);
  } else {
    console.log("Not found (possibly already changed):", oldText.split("\n")[0]);
  }
}

fs.writeFileSync(file, code, "utf8");

const translations = {
  en: {
    astraAidSecurity: "ASTRAAID SECURITY",
    yourSafety: "Your safety.",
    ourPriority: "Our priority.",
    loginPanelDescription: "Access your AstraAid account to report emergencies, share your location and stay connected.",
    emergencySupport: "Emergency Support",
    gpsLocation: "GPS Location",
    quickResponse: "Quick Response",
    secureAccountAccess: "Secure Account Access",
    welcomeBack: "WELCOME BACK",
    enterEmailPlaceholder: "Enter your email address",
    enterPasswordPlaceholder: "Enter your password",
    pleaseWait: "Please wait...",
    orLabel: "OR",
    accountAccessProtected: "Your account access is protected."
  },

  kn: {
    astraAidSecurity: "ASTRAAID ಭದ್ರತೆ",
    yourSafety: "ನಿಮ್ಮ ಸುರಕ್ಷತೆ.",
    ourPriority: "ನಮ್ಮ ಆದ್ಯತೆ.",
    loginPanelDescription: "ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳನ್ನು ವರದಿ ಮಾಡಲು, ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಹಂಚಿಕೊಳ್ಳಲು ಮತ್ತು ಸಂಪರ್ಕದಲ್ಲಿರಲು ನಿಮ್ಮ AstraAid ಖಾತೆಗೆ ಪ್ರವೇಶಿಸಿ.",
    emergencySupport: "ತುರ್ತು ಸಹಾಯ",
    gpsLocation: "GPS ಸ್ಥಳ",
    quickResponse: "ತ್ವರಿತ ಪ್ರತಿಕ್ರಿಯೆ",
    secureAccountAccess: "ಸುರಕ್ಷಿತ ಖಾತೆ ಪ್ರವೇಶ",
    welcomeBack: "ಮತ್ತೆ ಸ್ವಾಗತ",
    enterEmailPlaceholder: "ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ",
    enterPasswordPlaceholder: "ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ",
    pleaseWait: "ದಯವಿಟ್ಟು ಕಾಯಿರಿ...",
    orLabel: "ಅಥವಾ",
    accountAccessProtected: "ನಿಮ್ಮ ಖಾತೆಯ ಪ್ರವೇಶವನ್ನು ಸುರಕ್ಷಿತಗೊಳಿಸಲಾಗಿದೆ."
  },

  hi: {
    astraAidSecurity: "ASTRAAID सुरक्षा",
    yourSafety: "आपकी सुरक्षा।",
    ourPriority: "हमारी प्राथमिकता।",
    loginPanelDescription: "आपातकाल की रिपोर्ट करने, अपना स्थान साझा करने और जुड़े रहने के लिए अपने AstraAid खाते में प्रवेश करें।",
    emergencySupport: "आपातकालीन सहायता",
    gpsLocation: "GPS स्थान",
    quickResponse: "त्वरित प्रतिक्रिया",
    secureAccountAccess: "सुरक्षित खाता प्रवेश",
    welcomeBack: "वापस स्वागत है",
    enterEmailPlaceholder: "अपना ईमेल पता दर्ज करें",
    enterPasswordPlaceholder: "अपना पासवर्ड दर्ज करें",
    pleaseWait: "कृपया प्रतीक्षा करें...",
    orLabel: "या",
    accountAccessProtected: "आपके खाते का प्रवेश सुरक्षित है।"
  },

  ml: {
    astraAidSecurity: "ASTRAAID സുരക്ഷ",
    yourSafety: "നിങ്ങളുടെ സുരക്ഷ.",
    ourPriority: "ഞങ്ങളുടെ മുൻഗണന.",
    loginPanelDescription: "അടിയന്തര സാഹചര്യങ്ങൾ റിപ്പോർട്ട് ചെയ്യാനും നിങ്ങളുടെ ലൊക്കേഷൻ പങ്കിടാനും ബന്ധം നിലനിർത്താനും AstraAid അക്കൗണ്ടിൽ പ്രവേശിക്കുക.",
    emergencySupport: "അടിയന്തര സഹായം",
    gpsLocation: "GPS ലൊക്കേഷൻ",
    quickResponse: "വേഗത്തിലുള്ള പ്രതികരണം",
    secureAccountAccess: "സുരക്ഷിത അക്കൗണ്ട് പ്രവേശനം",
    welcomeBack: "വീണ്ടും സ്വാഗതം",
    enterEmailPlaceholder: "നിങ്ങളുടെ ഇമെയിൽ വിലാസം നൽകുക",
    enterPasswordPlaceholder: "നിങ്ങളുടെ പാസ്‌വേഡ് നൽകുക",
    pleaseWait: "ദയവായി കാത്തിരിക്കുക...",
    orLabel: "അല്ലെങ്കിൽ",
    accountAccessProtected: "നിങ്ങളുടെ അക്കൗണ്ട് പ്രവേശനം സുരക്ഷിതമാണ്."
  },

  ta: {
    astraAidSecurity: "ASTRAAID பாதுகாப்பு",
    yourSafety: "உங்கள் பாதுகாப்பு.",
    ourPriority: "எங்கள் முன்னுரிமை.",
    loginPanelDescription: "அவசரநிலைகளைப் புகாரளிக்கவும், உங்கள் இருப்பிடத்தைப் பகிரவும், தொடர்ந்து தொடர்பில் இருக்கவும் AstraAid கணக்கில் நுழையுங்கள்.",
    emergencySupport: "அவசர உதவி",
    gpsLocation: "GPS இருப்பிடம்",
    quickResponse: "விரைவான பதில்",
    secureAccountAccess: "பாதுகாப்பான கணக்கு அணுகல்",
    welcomeBack: "மீண்டும் வரவேற்கிறோம்",
    enterEmailPlaceholder: "உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும்",
    enterPasswordPlaceholder: "உங்கள் கடவுச்சொல்லை உள்ளிடவும்",
    pleaseWait: "தயவுசெய்து காத்திருக்கவும்...",
    orLabel: "அல்லது",
    accountAccessProtected: "உங்கள் கணக்கு அணுகல் பாதுகாக்கப்பட்டுள்ளது."
  },

  te: {
    astraAidSecurity: "ASTRAAID భద్రత",
    yourSafety: "మీ భద్రత.",
    ourPriority: "మా ప్రాధాన్యత.",
    loginPanelDescription: "అత్యవసర పరిస్థితులను నివేదించడానికి, మీ స్థానాన్ని పంచుకోవడానికి మరియు అనుసంధానంగా ఉండటానికి మీ AstraAid ఖాతాలోకి ప్రవేశించండి.",
    emergencySupport: "అత్యవసర సహాయం",
    gpsLocation: "GPS స్థానం",
    quickResponse: "త్వరిత స్పందన",
    secureAccountAccess: "సురక్షిత ఖాతా ప్రవేశం",
    welcomeBack: "తిరిగి స్వాగతం",
    enterEmailPlaceholder: "మీ ఇమెయిల్ చిరునామాను నమోదు చేయండి",
    enterPasswordPlaceholder: "మీ పాస్‌వర్డ్‌ను నమోదు చేయండి",
    pleaseWait: "దయచేసి వేచి ఉండండి...",
    orLabel: "లేదా",
    accountAccessProtected: "మీ ఖాతా ప్రవేశం సురక్షితంగా ఉంది."
  }
};

for (const [language, values] of Object.entries(translations)) {
  const localeFile = path.join("src", "locales", language + ".json");
  const data = JSON.parse(fs.readFileSync(localeFile, "utf8"));

  Object.assign(data, values);

  fs.copyFileSync(localeFile, localeFile + ".backup");
  fs.writeFileSync(localeFile, JSON.stringify(data, null, 2) + "\n", "utf8");

  console.log("Updated translations:", language);
}

console.log("\nAstraAid login translations updated!");
