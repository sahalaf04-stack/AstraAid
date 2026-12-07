import json
from pathlib import Path

translations = {
    "en": {
        "about": "About",
        "howItWorks": "How it works",
        "safety": "Safety",
        "dashboard": "Dashboard",
        "adminDashboard": "Admin Dashboard",
        "login": "Login",
        "register": "Register",
        "emergencyHistory": "Emergency History",
        "profile": "Profile",
        "logout": "Logout",
        "menu": "Menu",
        "selectLanguage": "Select language"
    },
    "kn": {
        "about": "ನಮ್ಮ ಬಗ್ಗೆ",
        "howItWorks": "ಇದು ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ",
        "safety": "ಸುರಕ್ಷತೆ",
        "dashboard": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
        "adminDashboard": "ನಿರ್ವಾಹಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
        "login": "ಲಾಗಿನ್",
        "register": "ನೋಂದಣಿ",
        "emergencyHistory": "ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳ ಇತಿಹಾಸ",
        "profile": "ಪ್ರೊಫೈಲ್",
        "logout": "ಲಾಗ್ ಔಟ್",
        "menu": "ಮೆನು",
        "selectLanguage": "ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ"
    },
    "hi": {
        "about": "हमारे बारे में",
        "howItWorks": "यह कैसे काम करता है",
        "safety": "सुरक्षा",
        "dashboard": "डैशबोर्ड",
        "adminDashboard": "एडमिन डैशबोर्ड",
        "login": "लॉगिन",
        "register": "पंजीकरण",
        "emergencyHistory": "आपातकालीन इतिहास",
        "profile": "प्रोफ़ाइल",
        "logout": "लॉग आउट",
        "menu": "मेनू",
        "selectLanguage": "भाषा चुनें"
    },
    "ml": {
        "about": "ഞങ്ങളെക്കുറിച്ച്",
        "howItWorks": "ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു",
        "safety": "സുരക്ഷ",
        "dashboard": "ഡാഷ്ബോർഡ്",
        "adminDashboard": "അഡ്മിൻ ഡാഷ്ബോർഡ്",
        "login": "ലോഗിൻ",
        "register": "രജിസ്റ്റർ ചെയ്യുക",
        "emergencyHistory": "അടിയന്തര ചരിത്രം",
        "profile": "പ്രൊഫൈൽ",
        "logout": "ലോഗ് ഔട്ട്",
        "menu": "മെനു",
        "selectLanguage": "ഭാഷ തിരഞ്ഞെടുക്കുക"
    },
    "ta": {
        "about": "எங்களைப் பற்றி",
        "howItWorks": "இது எவ்வாறு செயல்படுகிறது",
        "safety": "பாதுகாப்பு",
        "dashboard": "டாஷ்போர்டு",
        "adminDashboard": "நிர்வாக டாஷ்போர்டு",
        "login": "உள்நுழை",
        "register": "பதிவு செய்யவும்",
        "emergencyHistory": "அவசரகால வரலாறு",
        "profile": "சுயவிவரம்",
        "logout": "வெளியேறு",
        "menu": "பட்டியல்",
        "selectLanguage": "மொழியைத் தேர்ந்தெடுக்கவும்"
    },
    "te": {
        "about": "మా గురించి",
        "howItWorks": "ఇది ఎలా పనిచేస్తుంది",
        "safety": "భద్రత",
        "dashboard": "డాష్‌బోర్డ్",
        "adminDashboard": "అడ్మిన్ డాష్‌బోర్డ్",
        "login": "లాగిన్",
        "register": "నమోదు",
        "emergencyHistory": "అత్యవసర చరిత్ర",
        "profile": "ప్రొఫైల్",
        "logout": "లాగ్ అవుట్",
        "menu": "మెనూ",
        "selectLanguage": "భాషను ఎంచుకోండి"
    }
}

for lang, values in translations.items():
    path = Path("src/locales") / f"{lang}.json"

    with path.open("r", encoding="utf-8-sig") as f:
        existing = json.load(f)

    existing.update(values)

    with path.open("w", encoding="utf-8") as f:
        json.dump(existing, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"Updated {lang}.json")

print("\nNavbar translations updated successfully!")
