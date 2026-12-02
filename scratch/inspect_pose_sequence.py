import cv2
import numpy as np
import os
import math

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

# We want to measure the position of facial features (eyes/nose/mouth) relative to the head center
# In HSV, skin/hair/features are non-background (background is solid red ~ (244, 10, 9)).

results = []

for f in range(total_frames):
    ret, frame = cap.read()
    if not ret:
        break
        
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    
    # Red background mask
    bg_diff = np.linalg.norm(rgb.astype(float) - np.array([244.0, 10.0, 9.0]), axis=2)
    fg_mask = (bg_diff > 40).astype(np.uint8)
    
    # Head region (y from 300 to 700, x from 700 to 1200)
    y1, y2 = 250, 650
    x1, x2 = 750, 1170
    
    head_fg = fg_mask[y1:y2, x1:x2]
    head_rgb = rgb[y1:y2, x1:x2]
    
    # Find head center of mass
    hy, hx = np.where(head_fg > 0)
    if len(hx) == 0:
        continue
    head_cx = np.mean(hx)
    head_cy = np.mean(hy)
    
    # Dark facial features (eyes, eyebrows, nostrils, mouth) inside head region
    # Darker pixels in head: brightness < threshold
    gray_head = cv2.cvtColor(head_rgb, cv2.COLOR_RGB2GRAY)
    dark_mask = (gray_head < 80) & (head_fg > 0)
    
    dy, dx = np.where(dark_mask)
    if len(dx) > 0:
        feat_cx = np.mean(dx)
        feat_cy = np.mean(dy)
        
        # Vector from head center to features center
        vx = feat_cx - head_cx
        vy = feat_cy - head_cy
        dist = math.hypot(vx, vy)
        
        # Angle in degrees (0 = right, 90 = down, 180 = left, -90/270 = up)
        angle_deg = (math.degrees(math.atan2(vy, vx))) % 360
        
        results.append((f, vx, vy, dist, angle_deg))

cap.release()

print(f"{'Frame':<8} {'vx':<8} {'vy':<8} {'Dist':<8} {'AngleDeg':<10}")
print("-" * 50)
for r in results[::4]: # Print every 4th frame
    print(f"{r[0]:<8} {r[1]:<8.2f} {r[2]:<8.2f} {r[3]:<8.2f} {r[4]:<10.2f}")

