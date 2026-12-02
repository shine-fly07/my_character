import cv2
import numpy as np
import os

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

# We will save face crops for all 240 frames into scratch/face_crops/
crop_dir = os.path.join("scratch", "face_crops")
os.makedirs(crop_dir, exist_ok=True)

# Also let's measure optical flow or pixel differences between consecutive frames to identify motion segments
frame_diffs = []
prev_gray = None

for f in range(total_frames):
    ret, frame = cap.read()
    if not ret:
        break
    
    # Face crop region roughly around head: 25% to 65% height, 35% to 65% width
    h, w, _ = frame.shape
    face_crop = frame[int(h*0.25):int(h*0.65), int(w*0.35):int(w*0.65)]
    cv2.putText(face_crop, f"{f}", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
    cv2.imwrite(os.path.join(crop_dir, f"face_{f:03d}.jpg"), face_crop)
    
    gray = cv2.cvtColor(face_crop, cv2.COLOR_BGR2GRAY)
    if prev_gray is not None:
        diff = cv2.absdiff(gray, prev_gray)
        frame_diffs.append((f, np.mean(diff)))
    prev_gray = gray

cap.release()

print("Motion spikes (large head movement):")
sorted_diffs = sorted(frame_diffs, key=lambda x: x[1], reverse=True)
for f, diff in sorted_diffs[:20]:
    print(f"Frame {f-1} -> {f}: diff = {diff:.2f}")

