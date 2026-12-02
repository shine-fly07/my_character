import cv2
import numpy as np
import os

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

# We can save a grid of face crops for EVERY 3 frames to see the rotation visually
# Let's save 80 face crops into scratch/face_grid/

grid_dir = os.path.join("scratch", "face_grid")
os.makedirs(grid_dir, exist_ok=True)

# Head bounding box in 1920x1080: y: 250..650, x: 750..1170 (400x420)
crop_w, crop_h = 200, 210

cols = 10
rows = 8  # 80 frames total (every 3rd frame)
grid_img = np.zeros((rows * crop_h, cols * crop_w, 3), dtype=np.uint8)

f_idx = 0
for f in range(total_frames):
    ret, frame = cap.read()
    if not ret:
        break
    if f % 3 == 0 and f_idx < 80:
        crop = frame[250:670, 760:1160]
        resized = cv2.resize(crop, (crop_w, crop_h))
        cv2.putText(resized, f"F:{f}", (10, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
        
        r = f_idx // cols
        c = f_idx % cols
        grid_img[r*crop_h:(r+1)*crop_h, c*crop_w:(c+1)*crop_w] = resized
        f_idx += 1

cap.release()
cv2.imwrite("scratch/face_rotation_grid.jpg", grid_img)
print("Saved face_rotation_grid.jpg with 80 face crops.")
