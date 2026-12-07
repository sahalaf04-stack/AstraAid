import { useRef, useState, useEffect } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CATEGORY_LIST } from "../constants.js";

const LANGUAGE_CODES = {
  en: "en-IN",
  kn: "kn-IN",
  hi: "hi-IN",
  ml: "ml-IN",
  ta: "ta-IN",
  te: "te-IN",
};

const TEXT = {
  en: {
    title: "Voice SOS",
    subtitle: "Speak your emergency to activate an SOS alert.",
    listening: "Listening",
    ready: "Voice ready",
    recording: "Recording voice",
    speak: "Speak emergency",
    stopMic: "Stop microphone",
    handsFree: "Enable hands-free",
    stopHandsFree: "Stop hands-free",
    listeningMsg: "Listening... Speak your emergency.",
    stopped: "Voice listening stopped.",
    handsStopped: "Hands-free listening stopped.",
    heard: "Heard",
    recognised: "recognised. Opening confirmation...",
    unsupported: "Voice recognition is not supported. Try Chrome.",
    internet: "Internet connection is required for voice recognition.",
    denied: "Please allow microphone access in your browser.",
    noSpeech: "No speech detected. Please try again.",
    notRecognised: "Emergency category not recognised. Say Medical, Fire, Accident or Police.",
    micError: "Could not start the microphone. Please try again.",
    languages: "Supported languages: English, Kannada, Hindi, Malayalam, Tamil and Telugu.",
    keepOpen: "Keep this dashboard open while using hands-free mode.",
    recordingLimit: "30-second recording limit reached.",
  },

  kn: {
    title: "ಧ್ವನಿ SOS",
    subtitle: "ತುರ್ತು SOS ಎಚ್ಚರಿಕೆಯನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಲು ಮಾತನಾಡಿ.",
    listening: "ಆಲಿಸುತ್ತಿದೆ",
    ready: "ಧ್ವನಿ ಸಿದ್ಧವಾಗಿದೆ",
    recording: "ಧ್ವನಿ ರೆಕಾರ್ಡ್ ಆಗುತ್ತಿದೆ",
    speak: "ತುರ್ತು ಪರಿಸ್ಥಿತಿ ಹೇಳಿ",
    stopMic: "ಮೈಕ್ರೋಫೋನ್ ನಿಲ್ಲಿಸಿ",
    handsFree: "ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಸಕ್ರಿಯಗೊಳಿಸಿ",
    stopHandsFree: "ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ನಿಲ್ಲಿಸಿ",
    listeningMsg: "ಆಲಿಸುತ್ತಿದೆ... ನಿಮ್ಮ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯನ್ನು ಹೇಳಿ.",
    stopped: "ಧ್ವನಿ ಆಲಿಸುವಿಕೆಯನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ.",
    handsStopped: "ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಆಲಿಸುವಿಕೆಯನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ.",
    heard: "ಕೇಳಿದ್ದು",
    recognised: "ಗುರುತಿಸಲಾಗಿದೆ. ದೃಢೀಕರಣ ತೆರೆಯುತ್ತಿದೆ...",
    unsupported: "ಈ ಬ್ರೌಸರ್ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಯನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ. Chrome ಬಳಸಿ.",
    internet: "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಗೆ ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿದೆ.",
    denied: "ದಯವಿಟ್ಟು ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿಯನ್ನು ನೀಡಿ.",
    noSpeech: "ಯಾವುದೇ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    notRecognised: "ತುರ್ತು ಪರಿಸ್ಥಿತಿಯನ್ನು ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. ವೈದ್ಯಕೀಯ, ಬೆಂಕಿ, ಅಪಘಾತ ಅಥವಾ ಪೊಲೀಸ್ ಎಂದು ಹೇಳಿ.",
    micError: "ಮೈಕ್ರೋಫೋನ್ ಪ್ರಾರಂಭಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    languages: "ಬೆಂಬಲಿತ ಭಾಷೆಗಳು: ಇಂಗ್ಲಿಷ್, ಕನ್ನಡ, ಹಿಂದಿ, ಮಲಯಾಳಂ, ತಮಿಳು ಮತ್ತು ತೆಲುಗು.",
    keepOpen: "ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಬಳಸುವಾಗ ಈ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯೇ ಇರಲಿ.",
    recordingLimit: "30 ಸೆಕೆಂಡುಗಳ ರೆಕಾರ್ಡಿಂಗ್ ಮಿತಿ ತಲುಪಿದೆ.",
  },

  hi: {
    title: "वॉइस SOS",
    subtitle: "SOS अलर्ट सक्रिय करने के लिए अपनी आपात स्थिति बोलें।",
    listening: "सुन रहा है",
    ready: "वॉइस तैयार है",
    recording: "आवाज़ रिकॉर्ड हो रही है",
    speak: "आपात स्थिति बोलें",
    stopMic: "माइक्रोफोन बंद करें",
    handsFree: "हैंड्स-फ्री चालू करें",
    stopHandsFree: "हैंड्स-फ्री बंद करें",
    listeningMsg: "सुन रहा है... अपनी आपात स्थिति बताएं।",
    stopped: "वॉइस सुनना बंद कर दिया गया है।",
    handsStopped: "हैंड्स-फ्री सुनना बंद कर दिया गया है।",
    heard: "सुना गया",
    recognised: "पहचान लिया गया। पुष्टि खोली जा रही है...",
    unsupported: "यह ब्राउज़र वॉइस पहचान का समर्थन नहीं करता। Chrome इस्तेमाल करें।",
    internet: "वॉइस पहचान के लिए इंटरनेट आवश्यक है।",
    denied: "कृपया माइक्रोफोन की अनुमति दें।",
    noSpeech: "कोई आवाज़ नहीं मिली। फिर से प्रयास करें।",
    notRecognised: "आपात स्थिति पहचान नहीं हुई। मेडिकल, आग, दुर्घटना या पुलिस बोलें।",
    micError: "माइक्रोफोन शुरू नहीं हो सका। फिर से प्रयास करें।",
    languages: "समर्थित भाषाएँ: अंग्रेज़ी, कन्नड़, हिंदी, मलयालम, तमिल और तेलुगु।",
    keepOpen: "हैंड्स-फ्री मोड के दौरान डैशबोर्ड खुला रखें।",
    recordingLimit: "30 सेकंड की रिकॉर्डिंग सीमा पूरी हो गई।",
  },

  ml: {
    title: "വോയ്സ് SOS",
    subtitle: "SOS അലേർട്ട് സജീവമാക്കാൻ നിങ്ങളുടെ അടിയന്തര സാഹചര്യം പറയുക.",
    listening: "കേൾക്കുന്നു",
    ready: "വോയ്സ് തയ്യാറാണ്",
    recording: "ശബ്ദം റെക്കോർഡ് ചെയ്യുന്നു",
    speak: "അടിയന്തര സാഹചര്യം പറയുക",
    stopMic: "മൈക്രോഫോൺ നിർത്തുക",
    handsFree: "ഹാൻഡ്സ്-ഫ്രീ പ്രവർത്തനക്ഷമമാക്കുക",
    stopHandsFree: "ഹാൻഡ്സ്-ഫ്രീ നിർത്തുക",
    listeningMsg: "കേൾക്കുന്നു... നിങ്ങളുടെ അടിയന്തര സാഹചര്യം പറയുക.",
    stopped: "വോയ്സ് കേൾക്കുന്നത് നിർത്തി.",
    handsStopped: "ഹാൻഡ്സ്-ഫ്രീ കേൾക്കുന്നത് നിർത്തി.",
    heard: "കേട്ടത്",
    recognised: "തിരിച്ചറിഞ്ഞു. സ്ഥിരീകരണം തുറക്കുന്നു...",
    unsupported: "ഈ ബ്രൗസർ വോയ്സ് തിരിച്ചറിയൽ പിന്തുണയ്ക്കുന്നില്ല. Chrome ഉപയോഗിക്കുക.",
    internet: "വോയ്സ് തിരിച്ചറിയലിന് ഇന്റർനെറ്റ് ആവശ്യമാണ്.",
    denied: "മൈക്രോഫോൺ അനുമതി നൽകുക.",
    noSpeech: "ശബ്ദം കണ്ടെത്തിയില്ല. വീണ്ടും ശ്രമിക്കുക.",
    notRecognised: "അടിയന്തര സാഹചര്യം തിരിച്ചറിഞ്ഞില്ല. മെഡിക്കൽ, തീപിടിത്തം, അപകടം അല്ലെങ്കിൽ പോലീസ് എന്ന് പറയുക.",
    micError: "മൈക്രോഫോൺ ആരംഭിക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.",
    languages: "പിന്തുണയ്ക്കുന്ന ഭാഷകൾ: ഇംഗ്ലീഷ്, കന്നഡ, ഹിന്ദി, മലയാളം, തമിഴ്, തെലുങ്ക്.",
    keepOpen: "ഹാൻഡ്സ്-ഫ്രീ ഉപയോഗിക്കുമ്പോൾ ഈ ഡാഷ്ബോർഡ് തുറന്നുവയ്ക്കുക.",
    recordingLimit: "30 സെക്കൻഡ് റെക്കോർഡിംഗ് പരിധി എത്തി.",
  },

  ta: {
    title: "குரல் SOS",
    subtitle: "SOS எச்சரிக்கையை செயல்படுத்த உங்கள் அவசரநிலையைப் பேசுங்கள்.",
    listening: "கேட்கிறது",
    ready: "குரல் தயார்",
    recording: "குரல் பதிவு செய்யப்படுகிறது",
    speak: "அவசரநிலையைச் சொல்லுங்கள்",
    stopMic: "மைக்ரோஃபோனை நிறுத்து",
    handsFree: "ஹேண்ட்ஸ்-ஃப்ரீ இயக்கு",
    stopHandsFree: "ஹேண்ட்ஸ்-ஃப்ரீ நிறுத்து",
    listeningMsg: "கேட்கிறது... உங்கள் அவசரநிலையைச் சொல்லுங்கள்.",
    stopped: "குரல் கேட்பது நிறுத்தப்பட்டது.",
    handsStopped: "ஹேண்ட்ஸ்-ஃப்ரீ கேட்பது நிறுத்தப்பட்டது.",
    heard: "கேட்டது",
    recognised: "அடையாளம் காணப்பட்டது. உறுதிப்படுத்தல் திறக்கப்படுகிறது...",
    unsupported: "இந்த உலாவி குரல் அடையாளத்தை ஆதரிக்கவில்லை. Chrome பயன்படுத்தவும்.",
    internet: "குரல் அடையாளத்திற்கு இணையம் தேவை.",
    denied: "மைக்ரோஃபோன் அனுமதியை வழங்கவும்.",
    noSpeech: "குரல் கேட்கப்படவில்லை. மீண்டும் முயற்சிக்கவும்.",
    notRecognised: "அவசரநிலை அடையாளம் காணப்படவில்லை. மருத்துவம், தீ, விபத்து அல்லது காவல்துறை என்று சொல்லுங்கள்.",
    micError: "மைக்ரோஃபோனைத் தொடங்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    languages: "ஆதரிக்கப்படும் மொழிகள்: ஆங்கிலம், கன்னடம், இந்தி, மலையாளம், தமிழ் மற்றும் தெலுங்கு.",
    keepOpen: "ஹேண்ட்ஸ்-ஃப்ரீ பயன்படுத்தும்போது இந்த டாஷ்போர்டைத் திறந்து வைக்கவும்.",
    recordingLimit: "30 விநாடி பதிவு வரம்பு முடிந்தது.",
  },

  te: {
    title: "వాయిస్ SOS",
    subtitle: "SOS హెచ్చరికను ప్రారంభించడానికి మీ అత్యవసర పరిస్థితిని చెప్పండి.",
    listening: "వింటోంది",
    ready: "వాయిస్ సిద్ధంగా ఉంది",
    recording: "వాయిస్ రికార్డ్ అవుతోంది",
    speak: "అత్యవసర పరిస్థితిని చెప్పండి",
    stopMic: "మైక్రోఫోన్ ఆపండి",
    handsFree: "హ్యాండ్స్-ఫ్రీ ప్రారంభించండి",
    stopHandsFree: "హ్యాండ్స్-ఫ్రీ ఆపండి",
    listeningMsg: "వింటోంది... మీ అత్యవసర పరిస్థితిని చెప్పండి.",
    stopped: "వాయిస్ వినడం ఆపివేయబడింది.",
    handsStopped: "హ్యాండ్స్-ఫ్రీ వినడం ఆపివేయబడింది.",
    heard: "విన్నది",
    recognised: "గుర్తించబడింది. నిర్ధారణ తెరవబడుతోంది...",
    unsupported: "ఈ బ్రౌజర్ వాయిస్ గుర్తింపును సపోర్ట్ చేయదు. Chrome ఉపయోగించండి.",
    internet: "వాయిస్ గుర్తింపుకు ఇంటర్నెట్ అవసరం.",
    denied: "దయచేసి మైక్రోఫోన్ అనుమతిని ఇవ్వండి.",
    noSpeech: "వాయిస్ గుర్తించబడలేదు. మళ్లీ ప్రయత్నించండి.",
    notRecognised: "అత్యవసర పరిస్థితి గుర్తించబడలేదు. వైద్యం, అగ్ని, ప్రమాదం లేదా పోలీస్ అని చెప్పండి.",
    micError: "మైక్రోఫోన్ ప్రారంభించలేకపోయాము.",
    languages: "మద్దతు ఉన్న భాషలు: ఇంగ్లీష్, కన్నడ, హిందీ, మలయాళం, తమిళం మరియు తెలుగు.",
    keepOpen: "హ్యాండ్స్-ఫ్రీ ఉపయోగిస్తున్నప్పుడు ఈ డాష్‌బోర్డ్ తెరిచి ఉంచండి.",
    recordingLimit: "30 సెకన్ల రికార్డింగ్ పరిమితి చేరుకుంది.",
  },
};

const EMERGENCY_WORDS = {
  medical: [
    "medical", "ambulance", "doctor", "hospital",
    "ವೈದ್ಯಕೀಯ", "ಆಂಬ್ಯುಲೆನ್ಸ್", "ಆಸ್ಪತ್ರೆ",
    "चिकित्सा", "एम्बुलेंस", "अस्पताल",
    "മെഡിക്കൽ", "ആംബുലൻസ്", "ആശുപത്രി",
    "மருத்துவம்", "ஆம்புலன்ஸ்", "மருத்துவமனை",
    "వైద్యం", "అంబులెన్స్", "ఆసుపత్రి",
  ],
  fire: [
    "fire", "burning",
    "ಬೆಂಕಿ", "ಅಗ್ನಿ",
    "आग", "अग्नि",
    "തീ", "തീപിടിത്തം",
    "தீ", "தீ விபத்து",
    "అగ్ని", "మంటలు",
  ],
  accident: [
    "accident", "crash",
    "ಅಪಘಾತ", "ರಸ್ತೆ ಅಪಘಾತ",
    "दुर्घटना", "सड़क दुर्घटना",
    "അപകടം", "വാഹനാപകടം",
    "விபத்து", "சாலை விபத்து",
    "ప్రమాదం", "రోడ్డు ప్రమాదం",
  ],
  police: [
    "police", "security", "theft", "robbery",
    "ಪೊಲೀಸ್", "ಕಳ್ಳತನ",
    "पुलिस", "चोरी",
    "പോലീസ്", "മോഷണം",
    "காவல்துறை", "திருட்டு",
    "పోలీసు", "దొంగతనం",
  ],
};

export default function VoiceSOS({ onDetected }) {
  const { i18n } = useTranslation();

  const lang = i18n.language?.split("-")[0] || "en";
  const t = TEXT[lang] || TEXT.en;

  const [listening, setListening] = useState(false);
  const [handsFree, setHandsFree] = useState(false);
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const handsFreeRef = useRef(false);
  const detectedRef = useRef(false);

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const recordedBlobRef = useRef(null);
  const pendingCategoryRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const onDetectedRef = useRef(onDetected);

  onDetectedRef.current = onDetected;

  const getCategory = (text) => {
    const value = text.toLowerCase();

    for (const [slug, words] of Object.entries(EMERGENCY_WORDS)) {
      if (words.some((word) => value.includes(word.toLowerCase()))) {
        return CATEGORY_LIST.find((category) => category.slug === slug);
      }
    }

    return null;
  };

  const releaseStream = () => {
    if (recordingTimerRef.current) {
      clearTimeout(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setRecording(false);
  };

  const finishRecording = (category = null, discard = false) => {
    pendingCategoryRef.current = discard ? null : category;

    if (discard) {
      chunksRef.current = [];
      recordedBlobRef.current = null;
    }

    const recorder = recorderRef.current;

    if (recorder && recorder.state === "recording") {
      recorder.stop();
      return;
    }

    releaseStream();

    if (category && !discard) {
      onDetectedRef.current?.(category, recordedBlobRef.current);
    }
  };

  const startRecording = async () => {
    if (recorderRef.current?.state === "recording") {
      return true;
    }

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError("Audio recording is not supported in this browser. Try Chrome.");
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;
      chunksRef.current = [];
      recordedBlobRef.current = null;
      pendingCategoryRef.current = null;

      const supportedTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/mp4",
      ];

      const mimeType = supportedTypes.find((type) =>
        MediaRecorder.isTypeSupported(type)
      );

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        recordedBlobRef.current = blob.size > 0 ? blob : null;

        const category = pendingCategoryRef.current;

        releaseStream();

        if (category) {
          onDetectedRef.current?.(category, recordedBlobRef.current);
        }
      };

      recorder.start(1000);
      setRecording(true);

      recordingTimerRef.current = setTimeout(() => {
        if (recorder.state === "recording") {
          setMessage(t.recordingLimit);
          recorder.stop();
        }
      }, 30000);

      return true;
    } catch (err) {
      console.error("Audio recording error:", err);
      releaseStream();
      setError(t.denied);
      return false;
    }
  };

  const stopListening = () => {
    handsFreeRef.current = false;
    detectedRef.current = false;

    setHandsFree(false);
    setListening(false);

    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    finishRecording(null, true);
  };

  const startListening = async (continuous = false) => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(t.unsupported);
      return;
    }

    if (!navigator.onLine) {
      setError(t.internet);
      return;
    }

    setError("");
    setMessage(t.listeningMsg);

    handsFreeRef.current = continuous;
    detectedRef.current = false;

    setHandsFree(continuous);
    setListening(true);

    const recordingStarted = await startRecording();

    if (!recordingStarted) {
      setListening(false);
      setHandsFree(false);
      handsFreeRef.current = false;
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = LANGUAGE_CODES[lang] || "en-IN";
    recognition.continuous = continuous;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;

    recognition.onresult = (event) => {
      if (detectedRef.current) return;

      const results = event.results[event.results.length - 1];

      let detectedCategory = null;
      let transcript = "";

      for (let i = 0; i < results.length; i++) {
        const text = results[i].transcript;
        transcript += text + " ";

        detectedCategory = getCategory(text);

        if (detectedCategory) break;
      }

      setMessage(`${t.heard}: ${transcript.trim()}`);

      if (detectedCategory) {
        detectedRef.current = true;
        handsFreeRef.current = false;

        setListening(false);
        setHandsFree(false);

        recognition.stop();
        recognitionRef.current = null;

        setMessage(`${detectedCategory.label} ${t.recognised}`);

        finishRecording(detectedCategory);
      } else {
        setError(t.notRecognised);
      }
    };

    recognition.onerror = (event) => {
      setListening(false);

      if (event.error === "not-allowed") {
        setError(t.denied);
      } else if (event.error === "no-speech") {
        setError(t.noSpeech);
      } else {
        setError(`${event.error}`);
      }

      if (event.error !== "no-speech") {
        handsFreeRef.current = false;
        setHandsFree(false);
        finishRecording(null, true);
      }
    };

    recognition.onend = () => {
      if (handsFreeRef.current && !detectedRef.current) {
        setTimeout(() => {
          if (handsFreeRef.current) {
            startListening(true);
          }
        }, 500);
      } else {
        setListening(false);
        recognitionRef.current = null;
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setListening(false);
      setHandsFree(false);
      handsFreeRef.current = false;
      setError(t.micError);
      finishRecording(null, true);
    }
  };

  const toggleHandsFree = () => {
    if (handsFree) {
      stopListening();
      setMessage(t.handsStopped);
    } else {
      startListening(true);
    }
  };

  useEffect(() => {
    return () => {
      handsFreeRef.current = false;

      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      }

      if (recordingTimerRef.current) {
        clearTimeout(recordingTimerRef.current);
      }

      if (recorderRef.current?.state === "recording") {
        recorderRef.current.onstop = null;
        recorderRef.current.stop();
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <section className="card voice-sos-card">
      <div className="row-between">
        <div>
          <h2>
            <Volume2 size={21} style={{ verticalAlign: "middle" }} />{" "}
            {t.title}
          </h2>

          <p className="muted">{t.subtitle}</p>
        </div>

        <span className="badge">
          {recording ? t.recording : listening ? t.listening : t.ready}
        </span>
      </div>

      {recording && (
        <div className="alert alert-error" style={{ marginTop: 12 }}>
          🔴 Recording your voice. Maximum duration: 30 seconds.
        </div>
      )}

      <div className="voice-sos-actions">
        <button
          className="btn btn-primary"
          onClick={() => {
            if (listening) {
              stopListening();
              setMessage(t.stopped);
            } else {
              startListening(false);
            }
          }}
          disabled={handsFree}
        >
          {listening && !handsFree ? (
            <MicOff size={18} />
          ) : (
            <Mic size={18} />
          )}

          {listening && !handsFree ? t.stopMic : t.speak}
        </button>

        <button
          className={`btn ${handsFree ? "btn-primary" : "btn-ghost"}`}
          onClick={toggleHandsFree}
        >
          {handsFree ? <MicOff size={18} /> : <Mic size={18} />}

          {handsFree ? t.stopHandsFree : t.handsFree}
        </button>
      </div>

      {message && (
        <p className="muted" style={{ marginTop: 12 }}>
          {message}
        </p>
      )}

      {error && (
        <div className="alert alert-error" style={{ marginTop: 12 }}>
          {error}
        </div>
      )}

      <small className="muted">
        {t.languages} {t.keepOpen}
      </small>
    </section>
  );
}