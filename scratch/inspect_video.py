import cv2
import numpy as np
import os
import json

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)

if not cap.isOpened():
    print(f"Error: Could not open {video_path}")
    exit(1)

total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
fps = cap.get(cv2.CAP_PROP_FPS)
width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

print(f"Video Info: {width}x{height}, Total Frames: {total_frames}, FPS: {fps}")

# Sample background color from top-left corner across 10 frames
bg_colors = []
for f in range(0, min(total_frames, 50), 5):
    cap.set(cv2.CAP_PROP_POS_FRAMES, f)
    ret, frame = cap.read()
    if ret:
        # Sample corner pixels (e.g. top left 10x10)
        corner = frame[0:10, 0:10]
        mean_bgr = corner.mean(axis=(0,1))
        bg_colors.append(mean_bgr)

avg_bgr = np.mean(bg_colors, axis=0)
b, g, r = [int(round(c)) for c in avg_bgr]
hex_color = f"#{r:02x}{g:02x}{b:02x}"
print(f"Detected Background Color: RGB({r}, {g}, {b}) -> HEX: {hex_color}")

# Save sample images every N frames to inspect rotation timeline
sample_dir = os.path.join("scratch", "video_samples")
os.makedirs(sample_dir, exist_ok=True)

step = max(1, total_frames // 40)
sample_info = []
for f in range(0, total_frames, step):
    cap.set(cv2.CAP_PROP_POS_FRAMES, f)
    ret, frame = cap.read()
    if ret:
        img_name = f"frame_{f:04d}.jpg"
        cv2.imwrite(os.path.join(sample_dir, img_name), frame)
        sample_info.append({"frame": f, "file": img_name})

cap.release()

with open(os.path.join("scratch", "samples_info.json"), "w") as f:
    json.dump({"total_frames": total_frames, "fps": fps, "width": width, "height": height, "hex_color": hex_color, "samples": sample_info}, f, indent=2)

print(f"Saved {len(sample_info)} sample frames to {sample_dir}")
