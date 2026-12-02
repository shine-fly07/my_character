import cv2
import numpy as np
import os
import math

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

# We can detect the pupil/eye or face position relative to head center in a crop region
# Let's crop around head: y: 200..700, x: 750..1170
head_y1, head_y2 = 200, 700
head_x1, head_x2 = 750, 1170

poses = []

for f in range(total_frames):
    ret, frame = cap.read()
    if not ret:
        break
    
    crop = frame[head_y1:head_y2, head_x1:head_x2]
    # Red background: BGR ~ (9, 10, 244)
    # Mask out background
    dist = np.linalg.norm(crop.astype(float) - np.array([9.0, 10.0, 244.0]), axis=2)
    fg_mask = (dist > 50).astype(np.uint8)
    
    # Calculate center of mass of fg (head)
    ys, xs = np.where(fg_mask > 0)
    if len(xs) == 0:
        continue
    cy, cx = np.mean(ys), np.mean(xs)
    
    # Calculate feature center (dark pixels inside head like eyes/hair/nose)
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    dark_mask = (gray < 70) & (fg_mask > 0)
    dys, dxs = np.where(dark_mask)
    if len(dxs) == 0:
        continue
    fcy, fcx = np.mean(dys), np.mean(dxs)
    
    # Offset from head center
    dx = fcx - cx
    dy = fcy - cy
    
    # Calculate angle: 0deg = Right (+X), 90deg = Down (+Y), 180deg = Left (-X), 270deg (-90) = Up (-Y)
    angle = math.degrees(math.atan2(dy, dx)) % 360
    dist_val = math.hypot(dx, dy)
    
    poses.append({
        "frame": f,
        "dx": float(dx),
        "dy": float(dy),
        "dist": float(dist_val),
        "angle": float(angle)
    })

cap.release()

# Let's print out frame ranges and direction angles
print(f"Total analyzed frames: {len(poses)}")
print(f"{'Frame':<8} {'dx':<8} {'dy':<8} {'dist':<8} {'angle':<8}")
for p in poses[::10]:
    print(f"{p['frame']:<8} {p['dx']:<8.2f} {p['dy']:<8.2f} {p['dist']:<8.2f} {p['angle']:<8.2f}")

with open("scratch/poses_data.json", "w") as f:
    import json
    json.dump(poses, f, indent=2)
