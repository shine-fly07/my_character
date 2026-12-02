import cv2
import numpy as np
import os
import json
import math

with open("scratch/catalog.json") as f:
    catalog = json.load(f)

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)
video_frames = []
while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break
    video_frames.append(frame)
cap.release()

print(f"Total video frames: {len(video_frames)}")

# Center neutral frame candidate: frame 230
center_frame = video_frames[230]

# We want 64 frames corresponding to angles 0, 5.625, 11.25, ..., 354.375 degrees
target_angles = [i * (360.0 / 64.0) for i in range(64)]

# Find for each target angle the best video frame that matches that angle and has good feature distance
selected_frames_info = []

for idx, target_angle in enumerate(target_angles):
    # Find frame in video_frames with minimum circular angle difference
    best_f = 0
    best_diff = 360.0
    best_dist = 0
    
    for item in catalog:
        f_num = item["frame"]
        f_angle = item["angle"]
        f_dist = item["dist"]
        
        # We prefer frames that are active (dist > 5)
        # Circular angle difference
        diff = abs((f_angle - target_angle + 180) % 360 - 180)
        
        # Penalize low motion / static center frames unless target angle matches
        penalty = 0.0 if f_dist > 5 else 30.0
        total_score = diff + penalty
        
        if total_score < best_diff:
            best_diff = total_score
            best_f = f_num
            best_dist = f_dist
            
    selected_frames_info.append({
        "index": idx,
        "target_angle": round(target_angle, 2),
        "frame_num": best_f,
        "actual_angle": catalog[best_f]["angle"],
        "angle_diff": round(best_diff, 2)
    })

print("Selected 64 frames mapping summary:")
for info in selected_frames_info[::8]:
    print(f"Angle {info['target_angle']:>6.1f}° -> Frame {info['frame_num']:>3d} (actual: {info['actual_angle']:>6.1f}°)")

# Let's save the 64 webp frames to public/frames/
out_dir = os.path.join("public", "frames")
os.makedirs(out_dir, exist_ok=True)

# Save center.webp
cv2.imwrite(os.path.join("public", "center.webp"), center_frame, [int(cv2.IMWRITE_WEBP_QUALITY), 95])
cv2.imwrite(os.path.join(out_dir, "center.webp"), center_frame, [int(cv2.IMWRITE_WEBP_QUALITY), 95])
print("Saved center.webp")

# Save frame_00.webp to frame_63.webp
for info in selected_frames_info:
    idx = info["index"]
    f_num = info["frame_num"]
    img = video_frames[f_num]
    fname = f"frame_{idx:02d}.webp"
    cv2.imwrite(os.path.join(out_dir, fname), img, [int(cv2.IMWRITE_WEBP_QUALITY), 92])

print(f"Saved 64 high-quality WebP frames to {out_dir}")

# Print exact frame numbers for the 8 compass directions
compass_indices = {
    "RIGHT (0°)": 0,
    "UP-RIGHT (45°)": 8,
    "UP (90°)": 16,
    "UP-LEFT (135°)": 24,
    "LEFT (180°)": 32,
    "DOWN-LEFT (225°)": 40,
    "DOWN (270°)": 48,
    "DOWN-RIGHT (315°)": 56
}

print("\n--- 8 COMPASS DIRECTIONS FRAME NUMBERS ---")
for name, idx in compass_indices.items():
    f_info = selected_frames_info[idx]
    print(f"{name:<20}: Video Frame {f_info['frame_num']:<3d} -> frame_{idx:02d}.webp")

print(f"CENTER neutral frame : Video Frame 230 -> center.webp")

with open("scratch/extraction_report.json", "w") as f:
    json.dump({
        "selected_frames": selected_frames_info,
        "compass_directions": {name: selected_frames_info[idx]['frame_num'] for name, idx in compass_indices.items()},
        "center_frame": 230
    }, f, indent=2)

