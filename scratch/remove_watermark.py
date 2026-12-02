import glob
import os
from PIL import Image
import numpy as np

def patch_star_in_image(file_path):
    img = Image.open(file_path)
    is_png = file_path.lower().endswith('.png')
    mode = img.mode
    
    rgb_img = img.convert('RGB')
    arr = np.array(rgb_img).astype(float)
    h, w, _ = arr.shape
    
    # Target red background color matching canvas background [244, 10, 9] (#f40a09)
    target = np.array([244.0, 10.0, 9.0])
    
    # Feathered blend zone: x from int(w*0.84) to int(w*0.90), y from int(h*0.76) to h
    x_start = int(w * 0.84)
    x_end = int(w * 0.90)
    y_start = int(h * 0.76)
    
    y_indices = np.arange(y_start, h)
    x_indices = np.arange(x_start, w)
    
    alpha_x = np.clip((x_indices - x_start) / (x_end - x_start), 0.0, 1.0)
    alpha_y = np.clip((y_indices - y_start) / 40.0, 0.0, 1.0)
    
    alpha_grid = alpha_y[:, None] * alpha_x[None, :]
    alpha_grid_3d = alpha_grid[:, :, None]
    
    region = arr[y_start:h, x_start:w]
    blended = (1.0 - alpha_grid_3d) * region + alpha_grid_3d * target
    
    arr[y_start:h, x_start:w] = blended
    
    patched_rgb = Image.fromarray(arr.astype(np.uint8))
    
    if mode == 'RGBA':
        alpha = img.split()[-1]
        patched_img = Image.merge('RGBA', (*patched_rgb.split(), alpha))
    else:
        patched_img = patched_rgb
        
    if is_png:
        patched_img.save(file_path, 'PNG')
    else:
        patched_img.save(file_path, 'WEBP', quality=98)

def main():
    files = sorted(glob.glob('public/frames/*.webp')) + ['public/center.webp', 'public/Character.png']
    print(f"Processing {len(files)} files with seamless feathered blend...")
    for f in files:
        patch_star_in_image(f)
    print("All files processed successfully!")

if __name__ == '__main__':
    main()
