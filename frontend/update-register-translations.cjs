const fs = require("fs");
const path = require("path");

const pagePath = path.join("src", "pages", "Register.jsx");

let page = fs.readFileSync(pagePath, "utf8");

const replacements = {
  "JOIN ASTRAAID": '{t("joinAstraAid")}',
  "Be prepared.": '{t("bePrepared")}',
  "Stay protected.": '{t("stayProtected")}',
  "Create your account to access emergency reporting,\n            GPS location sharing and essential safety features.": '{t("registerIntro")}',
  "Emergency Support": '{t("emergencySupport")}',
  "Location Sharing": '{t("locationSharing")}',
  "Secure Account": '{t("secureAccount")}',
  "Your safety starts with registration.": '{t("registrationSafety")}',
  "CREATE YOUR ACCOUNT": '{t("createYourAccount")}',
  "Profile Photo": '{t("profilePhoto")}',
  "Personal Information": '{t("personalInformation")}',
  "Account Security": '{t("accountSecurity")}',
  "Please wait...": '{t("pleaseWait")}',
  "Your information is handled securely.": '{t("informationSecure")}'
};

for (const [oldText, newText] of Object.entries(replacements)) {
  if (!page.includes(oldText)) {
    console.log("Not found (possibly already translated):", oldText);
  } else {
    page = page.replace(oldText, newText);
  }
}

fs.copyFileSync(pagePath, pagePath + ".backup");
fs.writeFileSync(pagePath, page, "utf8");

const translations = {
  en: {
    joinAstraAid: "JOIN ASTRAAID",
    bePrepared: "Be prepared.",
    stayProtected: "Stay protected.",
    registerIntro: "Create your account to access emergency reporting, GPS location sharing and essential safety features.",
    emergencySupport: "Emergency Support",
    locationSharing: "Location Sharing",
    secureAccount: "Secure Account",
    registrationSafety: "Your safety starts with registration.",
    createYourAccount: "CREATE YOUR ACCOUNT",
    profilePhoto: "Profile Photo",
    personalInformation: "Personal Information",
    accountSecurity: "Account Security",
    pleaseWait: "Please wait...",
    informationSecure: "Your information is handled securely."
  },
  kn: {
    joinAstraAid: "ASTRAAID ಗೆ ಸೇರಿ",
    bePrepared: "ಸಿದ್ಧರಾಗಿರಿ.",
    stayProtected: "ಸುರಕ್ಷಿತರಾಗಿರಿ.",
    registerIntro: "ತುರ್ತು ವರದಿ, GPS ಸ್ಥಳ ಹಂಚಿಕೆ ಮತ್ತು ಅಗತ್ಯ ಸುರಕ್ಷತಾ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಬಳಸಲು ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಿ.",
    emergencySupport: "ತುರ್ತು ಸಹಾಯ",
    locationSharing: "ಸ್ಥಳ ಹಂಚಿಕೆ",
    secureAccount: "ಸುರಕ್ಷಿತ ಖಾತೆ",
    registrationSafety: "ನಿಮ್ಮ ಸುರಕ್ಷತೆ ನೋಂದಣಿಯಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ.",
    createYourAccount: "ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಿ",
    profilePhoto: "ಪ್ರೊಫೈಲ್ ಫೋಟೋ",
    personalInformation: "ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ",
    accountSecurity: "ಖಾತೆಯ ಸುರಕ್ಷತೆ",
    pleaseWait: "ದಯವಿಟ್ಟು ಕಾಯಿರಿ...",
    informationSecure: "ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ನಿರ್ವಹಿಸಲಾಗುತ್ತದೆ."
  },
  hi: {
    joinAstraAid: "ASTRAAID से जुड़ें",
    bePrepared: "तैयार रहें।",
    stayProtected: "सुरक्षित रहें।",
    registerIntro: "आपातकालीन रिपोर्टिंग, GPS लोकेशन साझा करने और आवश्यक सुरक्षा सुविधाओं का उपयोग करने के लिए अपना खाता बनाएँ।",
    emergencySupport: "आपातकालीन सहायता",
    locationSharing: "लोकेशन साझा करना",
    secureAccount: "सुरक्षित खाता",
    registrationSafety: "आपकी सुरक्षा पंजीकरण से शुरू होती है।",
    createYourAccount: "अपना खाता बनाएँ",
    profilePhoto: "प्रोफ़ाइल फ़ोटो",
    personalInformation: "व्यक्तिगत जानकारी",
    accountSecurity: "खाता सुरक्षा",
    pleaseWait: "कृपया प्रतीक्षा करें...",
    informationSecure: "आपकी जानकारी सुरक्षित रूप से रखी जाती है।"
  },
  ml: {
    joinAstraAid: "ASTRAAID-ൽ ചേരുക",
    bePrepared: "തയ്യാറായിരിക്കുക.",
    stayProtected: "സുരക്ഷിതരായിരിക്കുക.",
    registerIntro: "അടിയന്തര റിപ്പോർട്ടിംഗ്, GPS ലൊക്കേഷൻ പങ്കിടൽ, ആവശ്യമായ സുരക്ഷാ സൗകര്യങ്ങൾ എന്നിവ ഉപയോഗിക്കാൻ അക്കൗണ്ട് സൃഷ്ടിക്കുക.",
    emergencySupport: "അടിയന്തര സഹായം",
    locationSharing: "ലൊക്കേഷൻ പങ്കിടൽ",
    secureAccount: "സുരക്ഷിത അക്കൗണ്ട്",
    registrationSafety: "നിങ്ങളുടെ സുരക്ഷ രജിസ്ട്രേഷനിലൂടെ ആരംഭിക്കുന്നു.",
    createYourAccount: "നിങ്ങളുടെ അക്കൗണ്ട് സൃഷ്ടിക്കുക",
    profilePhoto: "പ്രൊഫൈൽ ഫോട്ടോ",
    personalInformation: "വ്യക്തിഗത വിവരങ്ങൾ",
    accountSecurity: "അക്കൗണ്ട് സുരക്ഷ",
    pleaseWait: "ദയവായി കാത്തിരിക്കുക...",
    informationSecure: "നിങ്ങളുടെ വിവരങ്ങൾ സുരക്ഷിതമായി കൈകാര്യം ചെയ്യുന്നു."
  },
  ta: {
    joinAstraAid: "ASTRAAID-இல் இணையுங்கள்",
    bePrepared: "தயாராக இருங்கள்.",
    stayProtected: "பாதுகாப்பாக இருங்கள்.",
    registerIntro: "அவசர அறிக்கை, GPS இருப்பிடப் பகிர்வு மற்றும் அத்தியாவசிய பாதுகாப்பு அம்சங்களைப் பயன்படுத்த உங்கள் கணக்கை உருவாக்குங்கள்.",
    emergencySupport: "அவசர உதவி",
    locationSharing: "இருப்பிடப் பகிர்வு",
    secureAccount: "பாதுகாப்பான கணக்கு",
    registrationSafety: "உங்கள் பாதுகாப்பு பதிவு செய்வதிலிருந்து தொடங்குகிறது.",
    createYourAccount: "உங்கள் கணக்கை உருவாக்குங்கள்",
    profilePhoto: "சுயவிவரப் புகைப்படம்",
    personalInformation: "தனிப்பட்ட தகவல்கள்",
    accountSecurity: "கணக்கு பாதுகாப்பு",
    pleaseWait: "தயவுசெய்து காத்திருக்கவும்...",
    informationSecure: "உங்கள் தகவல்கள் பாதுகாப்பாகக் கையாளப்படுகின்றன."
  },
  te: {
    joinAstraAid: "ASTRAAIDలో చేరండి",
    bePrepared: "సిద్ధంగా ఉండండి.",
    stayProtected: "సురక్షితంగా ఉండండి.",
    registerIntro: "అత్యవసర నివేదికలు, GPS లొకేషన్ భాగస్వామ్యం మరియు అవసరమైన భద్రతా ఫీచర్లను ఉపయోగించడానికి మీ ఖాతాను సృష్టించండి.",
    emergencySupport: "అత్యవసర సహాయం",
    locationSharing: "లొకేషన్ భాగస్వామ్యం",
    secureAccount: "సురక్షిత ఖాతా",
    registrationSafety: "మీ భద్రత నమోదు చేయడంతో ప్రారంభమవుతుంది.",
    createYourAccount: "మీ ఖాతాను సృష్టించండి",
    profilePhoto: "ప్రొఫైల్ ఫోటో",
    personalInformation: "వ్యక్తిగత సమాచారం",
    accountSecurity: "ఖాతా భద్రత",
    pleaseWait: "దయచేసి వేచి ఉండండి...",
    informationSecure: "మీ సమాచారం సురక్షితంగా నిర్వహించబడుతుంది."
  }
};

for (const [lang, newKeys] of Object.entries(translations)) {
  const localePath = path.join("src", "locales", `${lang}.json`);

  if (!fs.existsSync(localePath)) {
    console.log("Locale file not found:", localePath);
    continue;
  }

  const locale = JSON.parse(fs.readFileSync(localePath, "utf8"));

  fs.copyFileSync(localePath, localePath + ".backup");

  Object.assign(locale, newKeys);

  fs.writeFileSync(
    localePath,
    JSON.stringify(locale, null, 2) + "\n",
    "utf8"
  );

  console.log(`Updated ${lang}.json`);
}

console.log("\nRegister page translations updated successfully!");
