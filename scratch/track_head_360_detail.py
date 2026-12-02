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

frame_data = []

for f in range(total_frames):
    ret, frame = cap.read()
    if not ret:
        break
    
    # Crop upper body/head: y: 200..750, x: 700..1220
    crop = frame[200:750, 700:1220]
    # Background color BGR ~ (9, 10, 244)
    b, g, r = crop[:, :, 0], crop[:, :, 1], crop[:, :, 2]
    # Character mask: not red background
    char_mask = (r < 200) | (g > 30) | (b > 30)
    
    # Face features: dark/skin/eyes (r < 180 and char_mask)
    face_mask = char_mask & (r > 40) # skin/hair/face area
    
    ys, xs = np.where(char_mask)
    if len(xs) > 0:
        head_cx = np.mean(xs)
        head_cy = np.mean(ys[:len(ys)//3]) # upper third is head top
        
        # nose/eyes: darkest features in upper half
        upper_mask = char_mask & (r < 120) & (g < 100) & (b < 100)
        u_ys, u_xs = np.where(upper_mask)
        if len(u_xs) > 0:
            feat_x = np.mean(u_xs)
            feat_y = np.mean(u_ys)
        else:
            feat_x, feat_y = head_cx, head_cy
            
        dx = feat_x - head_cx
        dy = feat_y - head_cy
        angle = (math.degrees(math.atan2(dy, dx))) % 360
        
        frame_data.append({
            "frame": f,
            "dx": round(float(dx), 2),
            "dy": round(float(dy), 2),
            "angle": round(float(angle), 2)
        })

cap.release()

# Print out frame by frame analysis in groups of 10
for i in range(0, total_frames, 10):
    chunk = frame_data[i:i+10]
    avg_angle = np.mean([c["angle"] for c in chunk])
    print(f"Frames {i:03d}-{i+9:03d}: Avg Angle = {avg_angle:.1f}°, dx = {chunk[0]['dx']}, dy = {chunk[0]['dy']}")

with open("scratch/detailed_frames.json", "w") as f:
    json.dump(frame_data, f, indent=2)
