import cv2
import numpy as np
import os

video_path = os.path.join("public", "Character.mp4")
if not os.path.exists(video_path):
    video_path = os.path.join("public", "character.mp4")

cap = cv2.VideoCapture(video_path)
total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

grid_cols = 6
grid_rows = 8  # 48 frames per sheet -> 5 sheets total for 240 frames
thumb_w, thumb_h = 320, 180

sheet_idx = 0
frame_count = 0

while cap.isOpened():
    sheet = np.zeros((grid_rows * thumb_h, grid_cols * thumb_w, 3), dtype=np.uint8)
    frames_in_sheet = 0
    
    for r in range(grid_rows):
        for c in range(grid_cols):
            ret, frame = cap.read()
            if not ret:
                break
            
            f_num = frame_count
            frame_count += 1
            frames_in_sheet += 1
            
            thumb = cv2.resize(frame, (thumb_w, thumb_h))
            cv2.putText(thumb, f"F:{f_num}", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
            
            y = r * thumb_h
            x = c * thumb_w
            sheet[y:y+thumb_h, x:x+thumb_w] = thumb
            
            if frame_count >= total_frames:
                break
        if frame_count >= total_frames:
            break
            
    if frames_in_sheet > 0:
        cv2.imwrite(os.path.join("scratch", f"sheet_{sheet_idx}.jpg"), sheet)
        print(f"Saved sheet_{sheet_idx}.jpg with {frames_in_sheet} frames")
        sheet_idx += 1
    else:
        break

cap.release()
print("Done generating contact sheets.")
