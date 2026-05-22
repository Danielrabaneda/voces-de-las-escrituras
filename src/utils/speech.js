// 🎤 VOICE SYNTHESIS & RECOGNITION UTILS 🎤

let voiceMuted = false;

export function isVoiceMuted() {
  return voiceMuted;
}

export function setVoiceMuted(muted) {
  voiceMuted = muted;
  if (muted) {
    window.speechSynthesis?.cancel();
  }
}

// Voice name patterns to match male and female system voices
const FEMALE_VOICE_RE = /elvira|female|woman|femenin|lucia|elena|laura|rosa|monica|francisca|sabina|helena|paulina|camila|isabel|carolina/i;
const MALE_VOICE_RE   = /pablo|male|man|mascul|jorge|diego|alvaro|carlos|eduardo|juan|miguel|antonio|manuel|raul/i;

export function speak(text, onEnd, gender = "male") {
  if (!text || !window.speechSynthesis || voiceMuted) {
    if (onEnd) onEnd();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = "es-ES";
    utt.rate = 0.93;

    const isFemale = gender === "female";
    utt.pitch = isFemale ? 1.25 : 0.80;

    const getEsVoice = () => {
      const esVoices = window.speechSynthesis.getVoices().filter(v => v.lang.startsWith("es"));
      if (isFemale) {
        return esVoices.find(v => FEMALE_VOICE_RE.test(v.name))
            || esVoices.find(v => !MALE_VOICE_RE.test(v.name))
            || esVoices[0];
      } else {
        return esVoices.find(v => MALE_VOICE_RE.test(v.name))
            || esVoices.find(v => !FEMALE_VOICE_RE.test(v.name))
            || esVoices[0];
      }
    };

    const v = getEsVoice();
    if (v) {
      utt.voice = v;
    } else if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = () => {
        const vRetry = getEsVoice();
        if (vRetry) utt.voice = vRetry;
      };
    }

    if (onEnd) utt.onend = onEnd;
    utt.onerror = () => { if (onEnd) onEnd(); };
    window.speechSynthesis.speak(utt);
  } catch (err) {
    console.error("Speech synthesis failed:", err);
    if (onEnd) onEnd();
  }
}

export function stopSpeaking() {
  try {
    window.speechSynthesis?.cancel();
  } catch (_) {}
}
