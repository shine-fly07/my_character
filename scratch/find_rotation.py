import cv2
import numpy as np
import os
import json

frames_dir = os.path.join("scratch", "all_frames")
video_path = os.path.join("public", "Character.mp4")
cap = cv2.VideoCapture(video_path)

total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

frame_features = []

# Load cascade for face detection or feature tracking
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

for f in range(total_frames):
    ret, frame = cap.read()
    if not ret:
        break

    # Convert to HSV / RGB
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    
    # Mask out background (red background: H ~ 0 or 170-180, S > 100, V > 100)
    # Background hex #f40a09 is (244, 10, 9) in RGB.
    # Non-background mask:
    dist = np.linalg.norm(rgb.astype(float) - np.array([244.0, 10.0, 9.0]), axis=2)
    fg_mask = (dist > 50).astype(np.uint8)
    
    # Find bounding box of character
    y_indices, x_indices = np.where(fg_mask > 0)
    if len(x_indices) > 0:
        min_x, max_x = np.min(x_indices), np.max(x_indices)
        min_y, max_y = np.min(y_indices), np.max(y_indices)
        center_x = (min_x + max_x) / 2.0
        center_y = (min_y + max_y) / 2.0
    else:
        min_x, max_x, min_y, max_y, center_x, center_y = 0, 0, 0, 0, 0, 0

    # Crop head area (roughly top 45% of character height)
    head_y_max = int(min_y + (max_y - min_y) * 0.45)
    head_crop = rgb[min_y:head_y_max, min_x:max_x]
    
    # Center of mass of head crop fg
    head_mask = fg_mask[min_y:head_y_max, min_x:max_x]
    hy, hx = np.where(head_mask > 0)
    if len(hx) > 0:
        h_cx = np.mean(hx) + min_x
        h_cy = np.mean(hy) + min_y
    else:
        h_cx, h_cy = center_x, center_y

    frame_features.append({
        "frame": f,
        "h_cx": float(h_cx),
        "h_cy": float(h_cy),
        "min_x": int(min_x),
        "max_x": int(max_x),
        "min_y": int(min_y),
        "max_y": int(max_y)
    })

cap.release()

# Save features analysis
with open(os.path.join("scratch", "frame_features.json"), "w") as f:
    json.dump(frame_features, f, indent=2)

print("Saved frame features.")
