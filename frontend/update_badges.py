import json
from pathlib import Path

translations = {
    "en": {
        "statusNew": "New",
        "statusAcknowledged": "Acknowledged",
        "statusDispatched": "Dispatched",
        "statusResolved": "Resolved",
        "statusCancelled": "Cancelled",
        "badgeMedical": "Medical",
        "badgeFire": "Fire",
        "badgeAccident": "Accident",
        "badgePolice": "Police",
        "responsePending": "Pending",
        "responseResponded": "Responded",
        "responseResolved": "Resolved",
        "responseCancelled": "Cancelled"
    },
    "kn": {
        "statusNew": "ಹೊಸದು",
        "statusAcknowledged": "ಸ್ವೀಕರಿಸಲಾಗಿದೆ",
        "statusDispatched": "ಕಳುಹಿಸಲಾಗಿದೆ",
        "statusResolved": "ಪರಿಹರಿಸಲಾಗಿದೆ",
        "statusCancelled": "ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ",
        "badgeMedical": "ವೈದ್ಯಕೀಯ",
        "badgeFire": "ಅಗ್ನಿ",
        "badgeAccident": "ಅಪಘಾತ",
        "badgePolice": "ಪೊಲೀಸ್",
        "responsePending": "ಬಾಕಿಯಿದೆ",
        "responseResponded": "ಪ್ರತಿಕ್ರಿಯಿಸಲಾಗಿದೆ",
        "responseResolved": "ಪರಿಹರಿಸಲಾಗಿದೆ",
        "responseCancelled": "ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ"
    },
    "hi": {
        "statusNew": "नया",
        "statusAcknowledged": "स्वीकार किया गया",
        "statusDispatched": "भेज दिया गया",
        "statusResolved": "हल किया गया",
        "statusCancelled": "रद्द किया गया",
        "badgeMedical": "चिकित्सा",
        "badgeFire": "आग",
        "badgeAccident": "दुर्घटना",
        "badgePolice": "पुलिस",
        "responsePending": "लंबित",
        "responseResponded": "जवाब दिया गया",
        "responseResolved": "हल किया गया",
        "responseCancelled": "रद्द किया गया"
    },
    "ml": {
        "statusNew": "പുതിയത്",
        "statusAcknowledged": "സ്വീകരിച്ചു",
        "statusDispatched": "അയച്ചു",
        "statusResolved": "പരിഹരിച്ചു",
        "statusCancelled": "റദ്ദാക്കി",
        "badgeMedical": "വൈദ്യസഹായം",
        "badgeFire": "തീപിടിത്തം",
        "badgeAccident": "അപകടം",
        "badgePolice": "പോലീസ്",
        "responsePending": "കാത്തിരിക്കുന്നു",
        "responseResponded": "പ്രതികരിച്ചു",
        "responseResolved": "പരിഹരിച്ചു",
        "responseCancelled": "റദ്ദാക്കി"
    },
    "ta": {
        "statusNew": "புதியது",
        "statusAcknowledged": "ஏற்றுக்கொள்ளப்பட்டது",
        "statusDispatched": "அனுப்பப்பட்டது",
        "statusResolved": "தீர்க்கப்பட்டது",
        "statusCancelled": "ரத்து செய்யப்பட்டது",
        "badgeMedical": "மருத்துவம்",
        "badgeFire": "தீ",
        "badgeAccident": "விபத்து",
        "badgePolice": "காவல்துறை",
        "responsePending": "நிலுவையில்",
        "responseResponded": "பதிலளிக்கப்பட்டது",
        "responseResolved": "தீர்க்கப்பட்டது",
        "responseCancelled": "ரத்து செய்யப்பட்டது"
    },
    "te": {
        "statusNew": "కొత్తది",
        "statusAcknowledged": "ఆమోదించబడింది",
        "statusDispatched": "పంపబడింది",
        "statusResolved": "పరిష్కరించబడింది",
        "statusCancelled": "రద్దు చేయబడింది",
        "badgeMedical": "వైద్యం",
        "badgeFire": "అగ్ని",
        "badgeAccident": "ప్రమాదం",
        "badgePolice": "పోలీసులు",
        "responsePending": "పెండింగ్‌లో ఉంది",
        "responseResponded": "స్పందించారు",
        "responseResolved": "పరిష్కరించబడింది",
        "responseCancelled": "రద్దు చేయబడింది"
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

print("\nAll badge translations added successfully!")
