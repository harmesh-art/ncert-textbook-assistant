# nlp_engine.py
from deep_translator import GoogleTranslator
from langdetect import detect, DetectorFactory

# Fixes inconsistent detection results
DetectorFactory.seed = 0

class NLPEngine:
    def __init__(self):
        # Maps standard language codes if necessary
        self.primary_langs = ['en', 'hi', 'ur'] 

    def detect_language(self, text: str):
        """
        Returns 'en', 'hi', or 'ur'. Defaults to 'en' on failure.
        """
        try:
            detected = detect(text)
            if detected in self.primary_langs:
                return detected
            return 'en' # Fallback for mixed/hinglish
        except:
            return 'en'

    def translate(self, text: str, target_lang: str):
        """
        Translates text to target_lang. 
        """
        if target_lang == 'en':
            return text
            
        try:
            # Uses Google Translate API (Free wrapper)
            return GoogleTranslator(source='auto', target=target_lang).translate(text)
        except Exception as e:
            print(f"Translation Error: {e}")
            return text