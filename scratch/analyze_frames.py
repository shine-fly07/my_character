import cv2
import os

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)

frames_dir = os.path.join("scratch", "all_frames")
os.makedirs(frames_dir, exist_ok=True)

total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

for f in range(total_frames):
    ret, frame = cap.read()
    if not ret:
        break
    
    # Put frame number text on image for inspection
    annotated = frame.copy()
    cv2.putText(annotated, f"Frame {f}", (50, 100), cv2.FONT_HERSHEY_SIMPLEX, 2, (255, 255, 255), 4)
    cv2.imwrite(os.path.join(frames_dir, f"frame_{f:03d}.jpg"), annotated)

cap.release()
print(f"Extracted all {total_frames} annotated frames to {frames_dir}")
