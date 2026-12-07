from pathlib import Path
import json
import shutil

locales = {
    "en": {
        "joinAstraAid": "JOIN ASTRAAID",
        "registerHeroLine1": "Be prepared.",
        "registerHeroLine2": "Stay protected.",
        "registerHeroDescription": "Create your account to access emergency reporting, GPS location sharing and essential safety features.",
        "emergencySupport": "Emergency Support",
        "locationSharing": "Location Sharing",
        "secureAccount": "Secure Account",
        "registerSafetyNote": "Your safety starts with registration.",
        "createYourAccount": "CREATE YOUR ACCOUNT",
        "profilePhoto": "Profile Photo",
        "personalInformation": "Personal Information",
        "securityVerification": "Security Verification",
        "securityInstructions": "Complete the security verification below to protect your account from automated registrations.",
        "securityCompleted": "Security verification completed.",
        "accountSecurity": "Account Security"
    },
    "kn": {
        "joinAstraAid": "ಅಸ್ಟ್ರಾಎಯ್ಡ್‌ಗೆ ಸೇರಿ",
        "registerHeroLine1": "ಸಿದ್ಧರಾಗಿರಿ.",
        "registerHeroLine2": "ಸುರಕ್ಷಿತರಾಗಿರಿ.",
        "registerHeroDescription": "ತುರ್ತು ವರದಿಗಳು, GPS ಸ್ಥಳ ಹಂಚಿಕೆ ಮತ್ತು ಅಗತ್ಯ ಸುರಕ್ಷತಾ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಬಳಸಲು ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಿ.",
        "emergencySupport": "ತುರ್ತು ಸಹಾಯ",
        "locationSharing": "ಸ್ಥಳ ಹಂಚಿಕೆ",
        "secureAccount": "ಸುರಕ್ಷಿತ ಖಾತೆ",
        "registerSafetyNote": "ನಿಮ್ಮ ಸುರಕ್ಷತೆ ನೋಂದಣಿಯಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ.",
        "createYourAccount": "ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಿ",
        "profilePhoto": "ಪ್ರೊಫೈಲ್ ಫೋಟೋ",
        "personalInformation": "ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ",
        "securityVerification": "ಭದ್ರತಾ ಪರಿಶೀಲನೆ",
        "securityInstructions": "ಸ್ವಯಂಚಾಲಿತ ನೋಂದಣಿಗಳನ್ನು ತಡೆಯಲು ಕೆಳಗಿನ ಭದ್ರತಾ ಪರಿಶೀಲನೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.",
        "securityCompleted": "ಭದ್ರತಾ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಂಡಿದೆ.",
        "accountSecurity": "ಖಾತೆಯ ಭದ್ರತೆ"
    },
    "hi": {
        "joinAstraAid": "अस्ट्राएड से जुड़ें",
        "registerHeroLine1": "तैयार रहें।",
        "registerHeroLine2": "सुरक्षित रहें।",
        "registerHeroDescription": "आपातकालीन रिपोर्टिंग, GPS लोकेशन शेयरिंग और आवश्यक सुरक्षा सुविधाओं का उपयोग करने के लिए अपना खाता बनाएं।",
        "emergencySupport": "आपातकालीन सहायता",
        "locationSharing": "लोकेशन साझा करना",
        "secureAccount": "सुरक्षित खाता",
        "registerSafetyNote": "आपकी सुरक्षा पंजीकरण से शुरू होती है।",
        "createYourAccount": "अपना खाता बनाएं",
        "profilePhoto": "प्रोफ़ाइल फ़ोटो",
        "personalInformation": "व्यक्तिगत जानकारी",
        "securityVerification": "सुरक्षा सत्यापन",
        "securityInstructions": "स्वचालित पंजीकरण से अपने खाते की सुरक्षा के लिए नीचे दिया गया सुरक्षा सत्यापन पूरा करें।",
        "securityCompleted": "सुरक्षा सत्यापन पूरा हुआ।",
        "accountSecurity": "खाता सुरक्षा"
    },
    "ml": {
        "joinAstraAid": "അസ്ട്രാഎയ്ഡിൽ ചേരുക",
        "registerHeroLine1": "തയ്യാറായിരിക്കുക.",
        "registerHeroLine2": "സുരക്ഷിതരായിരിക്കുക.",
        "registerHeroDescription": "അടിയന്തര റിപ്പോർട്ടിംഗ്, GPS ലൊക്കേഷൻ പങ്കിടൽ, ആവശ്യമായ സുരക്ഷാ സവിശേഷതകൾ എന്നിവ ഉപയോഗിക്കാൻ നിങ്ങളുടെ അക്കൗണ്ട് സൃഷ്ടിക്കുക.",
        "emergencySupport": "അടിയന്തര സഹായം",
        "locationSharing": "ലൊക്കേഷൻ പങ്കിടൽ",
        "secureAccount": "സുരക്ഷിത അക്കൗണ്ട്",
        "registerSafetyNote": "നിങ്ങളുടെ സുരക്ഷ രജിസ്ട്രേഷനിലൂടെ ആരംഭിക്കുന്നു.",
        "createYourAccount": "നിങ്ങളുടെ അക്കൗണ്ട് സൃഷ്ടിക്കുക",
        "profilePhoto": "പ്രൊഫൈൽ ഫോട്ടോ",
        "personalInformation": "വ്യക്തിഗത വിവരങ്ങൾ",
        "securityVerification": "സുരക്ഷാ പരിശോധന",
        "securityInstructions": "ഓട്ടോമാറ്റിക് രജിസ്ട്രേഷനുകളിൽ നിന്ന് അക്കൗണ്ട് സംരക്ഷിക്കാൻ താഴെയുള്ള സുരക്ഷാ പരിശോധന പൂർത്തിയാക്കുക.",
        "securityCompleted": "സുരക്ഷാ പരിശോധന പൂർത്തിയായി.",
        "accountSecurity": "അക്കൗണ്ട് സുരക്ഷ"
    },
    "ta": {
        "joinAstraAid": "அஸ்ட்ராஎய்டில் இணையுங்கள்",
        "registerHeroLine1": "தயாராக இருங்கள்.",
        "registerHeroLine2": "பாதுகாப்பாக இருங்கள்.",
        "registerHeroDescription": "அவசரகால புகார்கள், GPS இருப்பிடப் பகிர்வு மற்றும் அத்தியாவசிய பாதுகாப்பு அம்சங்களைப் பயன்படுத்த உங்கள் கணக்கை உருவாக்குங்கள்.",
        "emergencySupport": "அவசர உதவி",
        "locationSharing": "இருப்பிடப் பகிர்வு",
        "secureAccount": "பாதுகாப்பான கணக்கு",
        "registerSafetyNote": "உங்கள் பாதுகாப்பு பதிவிலிருந்து தொடங்குகிறது.",
        "createYourAccount": "உங்கள் கணக்கை உருவாக்குங்கள்",
        "profilePhoto": "சுயவிவரப் படம்",
        "personalInformation": "தனிப்பட்ட தகவல்கள்",
        "securityVerification": "பாதுகாப்புச் சரிபார்ப்பு",
        "securityInstructions": "தானியங்கி பதிவுகளிலிருந்து உங்கள் கணக்கைப் பாதுகாக்க கீழே உள்ள பாதுகாப்புச் சரிபார்ப்பை முடிக்கவும்.",
        "securityCompleted": "பாதுகாப்புச் சரிபார்ப்பு முடிந்தது.",
        "accountSecurity": "கணக்குப் பாதுகாப்பு"
    },
    "te": {
        "joinAstraAid": "ఆస్ట్రాఎయిడ్‌లో చేరండి",
        "registerHeroLine1": "సిద్ధంగా ఉండండి.",
        "registerHeroLine2": "సురక్షితంగా ఉండండి.",
        "registerHeroDescription": "అత్యవసర నివేదికలు, GPS స్థాన భాగస్వామ్యం మరియు అవసరమైన భద్రతా ఫీచర్లను ఉపయోగించడానికి మీ ఖాతాను సృష్టించండి.",
        "emergencySupport": "అత్యవసర సహాయం",
        "locationSharing": "స్థాన భాగస్వామ్యం",
        "secureAccount": "సురక్షిత ఖాతా",
        "registerSafetyNote": "మీ భద్రత నమోదు ప్రక్రియతో ప్రారంభమవుతుంది.",
        "createYourAccount": "మీ ఖాతాను సృష్టించండి",
        "profilePhoto": "ప్రొఫైల్ ఫోటో",
        "personalInformation": "వ్యక్తిగత సమాచారం",
        "securityVerification": "భద్రతా ధృవీకరణ",
        "securityInstructions": "ఆటోమేటిక్ నమోదుల నుండి మీ ఖాతాను రక్షించడానికి దిగువ భద్రతా ధృవీకరణను పూర్తి చేయండి.",
        "securityCompleted": "భద్రతా ధృవీకరణ పూర్తయింది.",
        "accountSecurity": "ఖాతా భద్రత"
    }
}

# Update translation JSON files
for lang, additions in locales.items():
    path = Path(f"src/locales/{lang}.json")

    if not path.exists():
        raise SystemExit(f"Missing translation file: {path}")

    backup = path.with_suffix(path.suffix + ".bak")

    if not backup.exists():
        shutil.copy2(path, backup)

    data = json.loads(path.read_text(encoding="utf-8-sig"))

    for key, value in additions.items():
        data[key] = value

    path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8"
    )

    print(f"Updated {lang}.json")

# Update registration page JSX
path = Path("src/pages/Register.jsx")
s = path.read_text(encoding="utf-8")

replacements = {
    "JOIN ASTRAAID": '{t("joinAstraAid")}',
    "Be prepared.": '{t("registerHeroLine1")}',
    "Stay protected.": '{t("registerHeroLine2")}',
    """Create your account to access emergency reporting,
            GPS location sharing and essential safety features.""": '{t("registerHeroDescription")}',
    "Emergency Support": '{t("emergencySupport")}',
    "Location Sharing": '{t("locationSharing")}',
    "Secure Account": '{t("secureAccount")}',
    "Your safety starts with registration.": '{t("registerSafetyNote")}',
    "CREATE YOUR ACCOUNT": '{t("createYourAccount")}',
    "Profile Photo": '{t("profilePhoto")}',
    "Personal Information": '{t("personalInformation")}',
    "Security Verification": '{t("securityVerification")}',
    """Complete the security verification below
                to protect your account from automated registrations.""": '{t("securityInstructions")}',
    "Security verification completed.": '{t("securityCompleted")}',
    "Account Security": '{t("accountSecurity")}'
}

for old, new in replacements.items():
    count = s.count(old)

    if count != 1:
        raise SystemExit(
            f"Expected exactly one occurrence of {old!r}, found {count}. "
            "Register.jsx was not saved."
        )

    s = s.replace(old, new, 1)

path.write_text(s, encoding="utf-8")

print("\nSUCCESS: Registration page connected to all six languages.")
print("Existing translations preserved; backups created.")
