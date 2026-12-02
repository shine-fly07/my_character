import cv2
import numpy as np
import os

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

# We read all 240 frames
frames = []
while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break
    frames.append(frame)
cap.release()

print(f"Loaded {len(frames)} frames.")

# Let's inspect frame differences relative to the last 20 frames (which is usually neutral pose at the end)
neutral_ref = np.mean(frames[220:238], axis=0).astype(np.float32)

# Face crop y: 300..600, x: 800..1120
crop_y1, crop_y2 = 300, 600
crop_x1, crop_x2 = 800, 1120

face_diffs = []
for f, frame in enumerate(frames):
    diff = np.abs(frame[crop_y1:crop_y2, crop_x1:crop_x2].astype(np.float32) - neutral_ref[crop_y1:crop_y2, crop_x1:crop_x2])
    mean_diff = np.mean(diff)
    face_diffs.append((f, mean_diff))

# Print frames with lowest diff to neutral_ref (these are center neutral candidates)
sorted_neutral = sorted(face_diffs, key=lambda x: x[1])
print("\nTop neutral pose frame candidates (closest to end center pose):")
for f, d in sorted_neutral[:10]:
    print(f"Frame {f:03d}: diff = {d:.2f}")

# Now let's track the nose/eye movement vector (dx, dy) relative to neutral pose using cross-correlation / optical flow!
dx_list, dy_list = [], []

ref_crop = frames[230][crop_y1:crop_y2, crop_x1:crop_x2]
ref_gray = cv2.cvtColor(ref_crop, cv2.COLOR_BGR2GRAY)

for f, frame in enumerate(frames):
    curr_crop = frame[crop_y1:crop_y2, crop_x1:crop_x2]
    curr_gray = cv2.cvtColor(curr_crop, cv2.COLOR_BGR2GRAY)
    
    # Template match ref_gray in curr_gray or phase correlation
    shift, response = cv2.phaseCorrelate(np.float32(curr_gray), np.float32(ref_gray))
    dx, dy = shift
    dx_list.append((f, dx, dy))

print("\nSample feature displacement (dx, dy) relative to center pose (Frame 230):")
print(f"{'Frame':<8} {'dx':<10} {'dy':<10} {'Dir Estimation':<15}")
print("-" * 45)

dirs = []
for f, dx, dy in dx_list:
    # Estimate compass direction
    # dx > 0 means head moved left relative to ref (or template shift)
    # Let's map dx, dy to 8 compass directions
    angle = (np.degrees(np.arctan2(dy, dx))) % 360
    mag = np.hypot(dx, dy)
    
    if mag < 1.5:
        cdir = "CENTER"
    else:
        # Standard compass angles (dx=right, dy=down in pixel coords):
        # 0° = Right, 45° = Down-Right, 90° = Down, 135° = Down-Left, 180° = Left, 225° = Up-Left, 270° = Up, 315° = Up-Right
        if 337.5 <= angle or angle < 22.5:
            cdir = "RIGHT"
        elif 22.5 <= angle < 67.5:
            cdir = "DOWN-RIGHT"
        elif 67.5 <= angle < 112.5:
            cdir = "DOWN"
        elif 112.5 <= angle < 157.5:
            cdir = "DOWN-LEFT"
        elif 157.5 <= angle < 202.5:
            cdir = "LEFT"
        elif 202.5 <= angle < 247.5:
            cdir = "UP-LEFT"
        elif 247.5 <= angle < 292.5:
            cdir = "UP"
        else:
            cdir = "UP-RIGHT"
    dirs.append((f, dx, dy, mag, angle, cdir))

for f, dx, dy, mag, angle, cdir in dirs[::8]:
    print(f"{f:<8d} {dx:<10.2f} {dy:<10.2f} {mag:<8.2f} {angle:<8.1f} {cdir:<15}")

with open("scratch/compass_estimation.json", "w") as f:
    import json
    json.dump([{"frame": f, "dx": dx, "dy": dy, "mag": mag, "angle": angle, "dir": cdir} for f, dx, dy, mag, angle, cdir in dirs], f, indent=2)

