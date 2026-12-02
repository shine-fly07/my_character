import cv2
import numpy as np
import os
import json
import math

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

frames = []
while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break
    frames.append(frame)
cap.release()

# Let's save thumbnails of every frame to scratch/catalog/ and measure head angle & direction
cat_dir = os.path.join("scratch", "catalog")
os.makedirs(cat_dir, exist_ok=True)

# Find center frame candidate near end (frame 220-239) where head is looking directly at camera
center_candidate = 230
center_img = frames[center_candidate]

# Let's crop face area: 250..650, 750..1170
crop_y1, crop_y2 = 250, 650
crop_x1, crop_x2 = 750, 1170

ref_crop = center_img[crop_y1:crop_y2, crop_x1:crop_x2]
ref_gray = cv2.cvtColor(ref_crop, cv2.COLOR_BGR2GRAY)

catalog = []

for f, frame in enumerate(frames):
    crop = frame[crop_y1:crop_y2, crop_x1:crop_x2]
    # Save thumbnail
    thumb = cv2.resize(crop, (150, 150))
    cv2.putText(thumb, f"{f}", (10, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
    cv2.imwrite(os.path.join(cat_dir, f"f_{f:03d}.jpg"), thumb)
    
    # Calculate face shift dx, dy relative to center frame 230
    curr_gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    shift, resp = cv2.phaseCorrelate(np.float32(curr_gray), np.float32(ref_gray))
    dx, dy = shift # dx: positive = moved right, dy: positive = moved down
    
    # Angle calculation: 0° = RIGHT (+X, 3 o'clock), 90° = UP (-Y, 12 o'clock), 180° = LEFT (-X, 9 o'clock), 270° = DOWN (+Y, 6 o'clock)
    # Math angle in standard screen polar coordinates:
    # dx > 0 (Right), dy < 0 (Up) -> 0..90°
    # dx < 0 (Left), dy < 0 (Up) -> 90..180°
    # dx < 0 (Left), dy > 0 (Down) -> 180..270°
    # dx > 0 (Right), dy > 0 (Down) -> 270..360°
    
    # Let's compute angle_rad = atan2(-dy, dx)
    angle_rad = math.atan2(-dy, dx)
    angle_deg = (math.degrees(angle_rad)) % 360
    dist = math.hypot(dx, dy)
    
    catalog.append({
        "frame": f,
        "dx": round(float(dx), 2),
        "dy": round(float(dy), 2),
        "dist": round(float(dist), 2),
        "angle": round(float(angle_deg), 2)
    })

with open("scratch/catalog.json", "w") as f:
    json.dump(catalog, f, indent=2)

print(f"Catalog created for {len(catalog)} frames.")
