import sys
import json
import numpy as np
from extract import extract_mfcc_from_file

def enroll(audio_files):
    """
    Extract MFCC from multiple audio files and return averaged voiceprint
    audio_files: list of file paths
    """
    try:
        mfccs = []
        for i, filepath in enumerate(audio_files):
            mfcc = extract_mfcc_from_file(filepath)
            if mfcc is None:
                print(f"Warning: Could not extract MFCC from sample {i+1}", flush=True)
                continue
            mfccs.append(mfcc)
            print(f"Processed sample {i+1}/{len(audio_files)}", flush=True)

        if len(mfccs) == 0:
            print(json.dumps({"success": False, "error": "No valid audio samples"}), flush=True)
            return

        # average all MFCCs = voiceprint
        voiceprint = np.mean(mfccs, axis=0)

        print(json.dumps({
            "success":    True,
            "voiceprint": voiceprint.tolist()
        }), flush=True)

    except Exception as e:
        print(json.dumps({
            "success": False,
            "error":   str(e)
        }), flush=True)

if __name__ == "__main__":
    # receive file paths as JSON from Node.js
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "error": "No audio files provided"}))
        sys.exit(1)

    audio_files = json.loads(sys.argv[1])
    enroll(audio_files)
