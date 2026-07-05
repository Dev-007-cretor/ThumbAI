import sys
import json
import numpy as np
from extract import extract_mfcc_from_file, cosine_similarity

THRESHOLD = 0.82

def verify(audio_filepath, stored_voiceprint):
    """
    Extract MFCC from audio file and compare with stored voiceprint
    """
    try:
        mfcc = extract_mfcc_from_file(audio_filepath)

        if mfcc is None:
            print(json.dumps({"success": False, "error": "Could not extract features from audio"}), flush=True)
            return

        stored = np.array(stored_voiceprint, dtype=np.float32)
        score  = cosine_similarity(mfcc, stored)

        print(json.dumps({
            "success":   True,
            "match":     bool(score >= THRESHOLD),
            "score":     float(score),
            "threshold": THRESHOLD
        }), flush=True)

    except Exception as e:
        print(json.dumps({
            "success": False,
            "error":   str(e)
        }), flush=True)

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"success": False, "error": "Missing arguments"}))
        sys.exit(1)

    audio_filepath    = sys.argv[1]
    stored_voiceprint = json.loads(sys.argv[2])
    verify(audio_filepath, stored_voiceprint)
