import numpy as np
from scipy.fftpack import dct
from scipy.io import wavfile
import soundfile as sf
import os
import struct

def pre_emphasis(signal, coeff=0.97):
    return np.append(signal[0], signal[1:] - coeff * signal[:-1])

def frame_signal(signal, frame_size, frame_stride, sample_rate):
    frame_length = int(round(frame_size * sample_rate))
    frame_step   = int(round(frame_stride * sample_rate))
    signal_length = len(signal)
    num_frames = 1 + (signal_length - frame_length) // frame_step
    if num_frames <= 0:
        return np.array([])
    indices = (
        np.tile(np.arange(0, frame_length), (num_frames, 1)) +
        np.tile(np.arange(0, num_frames * frame_step, frame_step), (frame_length, 1)).T
    )
    return signal[indices.astype(np.int32)]

def apply_hamming(frames):
    return frames * np.hamming(frames.shape[1])

def power_spectrum(frames, NFFT=512):
    mag_frames = np.absolute(np.fft.rfft(frames, NFFT))
    return (1.0 / NFFT) * (mag_frames ** 2)

def mel_filterbank(pow_frames, sample_rate, num_filters=26, NFFT=512):
    low_mel  = 0
    high_mel = 2595 * np.log10(1 + (sample_rate / 2) / 700)
    mel_pts  = np.linspace(low_mel, high_mel, num_filters + 2)
    hz_pts   = 700 * (10 ** (mel_pts / 2595) - 1)
    bins     = np.floor((NFFT + 1) * hz_pts / sample_rate).astype(int)
    fbank    = np.zeros((num_filters, int(np.floor(NFFT / 2 + 1))))
    for m in range(1, num_filters + 1):
        f_minus = bins[m - 1]
        f_m     = bins[m]
        f_plus  = bins[m + 1]
        for k in range(f_minus, f_m):
            if f_m != f_minus:
                fbank[m-1, k] = (k - f_minus) / (f_m - f_minus)
        for k in range(f_m, f_plus):
            if f_plus != f_m:
                fbank[m-1, k] = (f_plus - k) / (f_plus - f_m)
    fb = np.dot(pow_frames, fbank.T)
    fb = np.where(fb == 0, np.finfo(float).eps, fb)
    return 20 * np.log10(fb)

def read_audio(filepath):
    """
    Read audio file and return (signal, sample_rate)
    Supports: wav, ogg, flac, aiff
    For webm: tries soundfile first, falls back to raw reading
    """
    ext = os.path.splitext(filepath)[1].lower()

    # try soundfile first (supports wav, ogg, flac, aiff)
    try:
        signal, sample_rate = sf.read(filepath, always_2d=False)
        # convert stereo to mono
        if len(signal.shape) > 1:
            signal = np.mean(signal, axis=1)
        signal = signal.astype(np.float32)
        # normalize if needed
        if signal.max() > 1.0:
            signal = signal / 32768.0
        return signal, sample_rate
    except Exception:
        pass

    # fallback for webm/unknown — try scipy wavfile
    try:
        sample_rate, signal = wavfile.read(filepath)
        if len(signal.shape) > 1:
            signal = np.mean(signal, axis=1)
        signal = signal.astype(np.float32)
        if signal.max() > 1.0:
            signal = signal / 32768.0
        return signal, sample_rate
    except Exception:
        pass

    # last fallback — read raw bytes as PCM
    try:
        with open(filepath, 'rb') as f:
            raw = f.read()
        signal = np.frombuffer(raw[-len(raw)//2*2:], dtype=np.int16).astype(np.float32)
        signal = signal / 32768.0
        sample_rate = 16000
        return signal, sample_rate
    except Exception as e:
        raise Exception(f"Cannot read audio file {filepath}: {e}")

def extract_mfcc_from_file(filepath, num_ceps=13):
    """Extract MFCC features from any audio file"""

    signal, sample_rate = read_audio(filepath)

    # resample to 16000 if needed
    if sample_rate != 16000:
        from scipy.signal import resample
        num_samples = int(len(signal) * 16000 / sample_rate)
        signal      = resample(signal, num_samples)
        sample_rate = 16000

    if len(signal) < 400:
        raise Exception("Audio too short — speak for at least 1 second")

    emphasized   = pre_emphasis(signal)
    frames       = frame_signal(emphasized, 0.025, 0.01, sample_rate)

    if len(frames) == 0:
        raise Exception("Could not extract frames from audio")

    frames       = apply_hamming(frames)
    pow_frames   = power_spectrum(frames)
    filter_banks = mel_filterbank(pow_frames, sample_rate)
    mfcc         = dct(filter_banks, type=2, axis=1, norm='ortho')[:, 1:(num_ceps + 1)]
    mfcc        -= np.mean(mfcc, axis=0)

    return np.mean(mfcc, axis=0)

def cosine_similarity(a, b):
    a    = np.array(a)
    b    = np.array(b)
    dot  = np.dot(a, b)
    norm = np.linalg.norm(a) * np.linalg.norm(b)
    if norm == 0:
        return 0
    return dot / norm