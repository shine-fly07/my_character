import cv2
import os

png_path = os.path.join("public", "Character.png")
if os.path.exists(png_path):
    img = cv2.imread(png_path)
    h, w, c = img.shape
    print(f"Character.png resolution: {w}x{h}, channels: {c}")
else:
    print("Character.png not found")
