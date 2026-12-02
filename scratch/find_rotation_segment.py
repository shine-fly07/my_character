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

# Let's inspect the head region in each frame.
# Solid background color: BGR (9, 10, 244) or RGB (244, 10, 9)
# Bounding box of head: y: 250..650, x: 750..1170

# Let's find the head tilt / rotation angle for each frame relative to neutral.
# In neutral pose (e.g. frame 230), character is looking straight ahead.
neutral_frame = frames[230]

# Let's compute nose/eye feature displacement or head pose for each frame
head_y1, head_y2 = 250, 650
head_x1, head_x2 = 750, 1170

angles = []
for f, frame in enumerate(frames):
    crop = frame[head_y1:head_y2, head_x1:head_x2]
    # Red background mask
    b, g, r = crop[:, :, 0], crop[:, :, 1], crop[:, :, 2]
    fg = (r < 220) | (g > 30) | (b > 30)
    
    ys, xs = np.where(fg)
    if len(xs) == 0:
        angles.append((f, 0.0, 0.0, 0.0, "CENTER"))
        continue
    
    cx = np.mean(xs)
    cy = np.mean(ys)
    
    # Dark facial features (eyes, nose, mouth)
    dark = fg & (r < 140) & (g < 120) & (b < 120)
    dys, dxs = np.where(dark)
    if len(dxs) > 0:
        fcx = np.mean(dxs)
        fcy = np.mean(dys)
    else:
        fcx, fcy = cx, cy
        
    # Vector relative to neutral frame 230 features
    # Neutral feature center:
    ncrop = neutral_frame[head_y1:head_y2, head_x1:head_x2]
    ndark = ((ncrop[:,:,2] < 220) | (ncrop[:,:,1] > 30)) & (ncrop[:,:,2] < 140) & (ncrop[:,:,1] < 120) & (ncrop[:,:,0] < 120)
    nys, nxs = np.where(ndark)
    ncx, ncy = np.mean(nxs), np.mean(nys)
    
    vec_x = fcx - ncx
    vec_y = fcy - ncy
    
    # In screen coordinates:
    # vec_x > 0 -> Right
    # vec_x < 0 -> Left
    # vec_y > 0 -> Down
    # vec_y < 0 -> Up
    
    # Math angle in standard math coordinates (0 = Right, 90 = Up, 180 = Left, 270 = Down):
    # Note: screen Y is inverted (+Y is down), so math_y = -vec_y
    math_angle = (math.degrees(math.atan2(-vec_y, vec_x))) % 360
    dist = math.hypot(vec_x, vec_y)
    
    angles.append((f, vec_x, vec_y, dist, math_angle))

print(f"{'Frame':<8} {'vec_x':<8} {'vec_y':<8} {'dist':<8} {'math_angle':<10}")
print("-" * 50)
for f, vx, vy, d, a in angles[::5]:
    print(f"{f:<8d} {vx:<8.1f} {vy:<8.1f} {d:<8.1f} {a:<10.1f}°")

with open("scratch/angles_summary.json", "w") as f:
    json.dump([{"frame": f, "vx": vx, "vy": vy, "dist": d, "angle": a} for f, vx, vy, d, a in angles], f, indent=2)

