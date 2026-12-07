import json
from pathlib import Path

translations = {
    "en": {
        "emergencyNumbersTitle": "Emergency numbers (India)",
        "emergencyNumbersDescription": "Work without internet on a phone. Tap to call.",
        "allEmergencies": "All emergencies",
        "police": "Police",
        "fire": "Fire",
        "ambulance": "Ambulance",
        "emergencyAmbulance": "Emergency ambulance",
        "womenHelpline": "Women helpline"
    },
    "kn": {
        "emergencyNumbersTitle": "ತುರ್ತು ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆಗಳು (ಭಾರತ)",
        "emergencyNumbersDescription": "ಫೋನ್‌ನಲ್ಲಿ ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದಿದ್ದರೂ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ. ಕರೆ ಮಾಡಲು ಒತ್ತಿರಿ.",
        "allEmergencies": "ಎಲ್ಲಾ ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳು",
        "police": "ಪೊಲೀಸ್",
        "fire": "ಅಗ್ನಿಶಾಮಕ",
        "ambulance": "ಆಂಬ್ಯುಲೆನ್ಸ್",
        "emergencyAmbulance": "ತುರ್ತು ಆಂಬ್ಯುಲೆನ್ಸ್",
        "womenHelpline": "ಮಹಿಳಾ ಸಹಾಯವಾಣಿ"
    },
    "hi": {
        "emergencyNumbersTitle": "आपातकालीन नंबर (भारत)",
        "emergencyNumbersDescription": "फोन पर इंटरनेट के बिना भी काम करते हैं। कॉल करने के लिए टैप करें।",
        "allEmergencies": "सभी आपात स्थितियाँ",
        "police": "पुलिस",
        "fire": "अग्निशमन",
        "ambulance": "एम्बुलेंस",
        "emergencyAmbulance": "आपातकालीन एम्बुलेंस",
        "womenHelpline": "महिला हेल्पलाइन"
    },
    "ml": {
        "emergencyNumbersTitle": "അടിയന്തര നമ്പറുകൾ (ഇന്ത്യ)",
        "emergencyNumbersDescription": "ഫോണിൽ ഇന്റർനെറ്റ് ഇല്ലെങ്കിലും പ്രവർത്തിക്കും. വിളിക്കാൻ അമർത്തുക.",
        "allEmergencies": "എല്ലാ അടിയന്തര സാഹചര്യങ്ങളും",
        "police": "പോലീസ്",
        "fire": "അഗ്നിശമന സേന",
        "ambulance": "ആംബുലൻസ്",
        "emergencyAmbulance": "അടിയന്തര ആംബുലൻസ്",
        "womenHelpline": "വനിതാ ഹെൽപ്‌ലൈൻ"
    },
    "ta": {
        "emergencyNumbersTitle": "அவசர உதவி எண்கள் (இந்தியா)",
        "emergencyNumbersDescription": "தொலைபேசியில் இணையம் இல்லாமலும் செயல்படும். அழைக்கத் தட்டவும்.",
        "allEmergencies": "அனைத்து அவசரநிலைகள்",
        "police": "காவல்துறை",
        "fire": "தீயணைப்பு",
        "ambulance": "ஆம்புலன்ஸ்",
        "emergencyAmbulance": "அவசர ஆம்புலன்ஸ்",
        "womenHelpline": "பெண்கள் உதவி எண்"
    },
    "te": {
        "emergencyNumbersTitle": "అత్యవసర నంబర్లు (భారతదేశం)",
        "emergencyNumbersDescription": "ఫోన్‌లో ఇంటర్నెట్ లేకపోయినా పనిచేస్తాయి. కాల్ చేయడానికి నొక్కండి.",
        "allEmergencies": "అన్ని అత్యవసర పరిస్థితులు",
        "police": "పోలీసులు",
        "fire": "అగ్నిమాపక శాఖ",
        "ambulance": "అంబులెన్స్",
        "emergencyAmbulance": "అత్యవసర అంబులెన్స్",
        "womenHelpline": "మహిళల హెల్ప్‌లైన్"
    }
}

locale_dir = Path("src/locales")

for lang, new_values in translations.items():
    file_path = locale_dir / f"{lang}.json"

    with file_path.open("r", encoding="utf-8-sig") as f:
        existing = json.load(f)

    existing.update(new_values)

    with file_path.open("w", encoding="utf-8") as f:
        json.dump(existing, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"Updated {lang}.json")

print("\nAll six language files updated successfully!")
