import cv2
import numpy as np
import os

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

# Extract every 5th frame with frame number overlay and save to scratch/timeline_samples/
sample_dir = os.path.join("scratch", "timeline_samples")
os.makedirs(sample_dir, exist_ok=True)

f = 0
while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break
    if f % 5 == 0:
        cv2.putText(frame, f"F:{f}", (50, 100), cv2.FONT_HERSHEY_SIMPLEX, 3, (0, 255, 0), 5)
        cv2.imwrite(os.path.join(sample_dir, f"frame_{f:03d}.jpg"), frame)
    f += 1

cap.release()
print(f"Extracted {total_frames//5} timeline sample frames.")
