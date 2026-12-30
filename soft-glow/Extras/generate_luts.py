"""Rebuild the original Soft Glow 16-level, 256x16 Lens Studio LUTs.
Requires numpy and Pillow. Run from any directory. NOT needed in Lens Studio.
"""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PRESETS = {
    # contrast, midtone lift, saturation, midtone RGB tint, highlight compression
    "Soft_Pink":    (0.965, 0.018, 0.99, (0.024, -0.006, 0.013), 0.010),
    "Peach_Glow":   (0.985, 0.014, 1.03, (0.025, 0.008, -0.018), 0.008),
    "Dreamy_Glow":  (0.925, 0.025, 0.93, (0.013, 0.004, 0.014), 0.020),
    "Natural_Glow": (1.015, 0.009, 1.01, (0.005, 0.002, -0.003), 0.006),
}

def grade(rgb, params):
    contrast, lift, sat, tint, shoulder = params
    rgb = np.asarray(rgb, dtype=np.float64)
    luma = (rgb * [0.2126, 0.7152, 0.0722]).sum(axis=-1, keepdims=True)
    # Gentle midtone-limited adjustments, strongest near 50% luminance.
    # Exact black and white are anchored. No skin-tone selection/lightening,
    # spatial blur, face geometry, or detail-removal in a LUT.
    mid = 4*luma*(1-luma)
    col = luma + (rgb - luma)*sat
    col += ((luma-0.5)*(contrast-1) + lift)*mid
    col += np.array(tint)*mid
    col -= shoulder * mid * luma**2
    return np.clip(col, 0, 1)

def identity():
    # Red increases left-to-right inside each 16x16 tile.
    # Green decreases top-to-bottom. Blue increases by tile index.
    y, x = np.indices((16, 256))
    return np.stack([(x % 16)/15, (15-y)/15, (x//16)/15], axis=-1)

def write_png(rgb, path):
    Image.fromarray(np.rint(rgb*255).astype(np.uint8), "RGB").save(
        path, compress_level=0
    )

if __name__ == "__main__":
    (ROOT / "Textures").mkdir(exist_ok=True)
    base = identity()
    for name, settings in PRESETS.items():
        write_png(grade(base, settings), ROOT/"Textures"/(name+"_LUT.png"))
    write_png(base, ROOT/"Extras"/"Neutral_Identity_LUT.png")
