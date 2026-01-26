#!/usr/bin/env python3
"""
Debug script to analyze the second image and see why it's only finding 3 components instead of 4.
"""

import os
from PIL import Image
import numpy as np
from collections import deque

def is_white(pixel, threshold=240):
    """Check if a pixel is considered white (background)"""
    return all(c >= threshold for c in pixel[:3])

def flood_fill(image_array, visited, start_row, start_col):
    """Find connected component using flood fill"""
    height, width = image_array.shape[:2]
    component_pixels = []
    queue = deque([(start_row, start_col)])
    
    while queue:
        row, col = queue.popleft()
        
        if (row < 0 or row >= height or col < 0 or col >= width or 
            visited[row, col] or is_white(image_array[row, col])):
            continue
            
        visited[row, col] = True
        component_pixels.append((row, col))
        
        # Add neighboring pixels (8-connectivity)
        for dr in [-1, 0, 1]:
            for dc in [-1, 0, 1]:
                if dr == 0 and dc == 0:
                    continue
                new_row, new_col = row + dr, col + dc
                if (0 <= new_row < height and 0 <= new_col < width and 
                    not visited[new_row, new_col] and 
                    not is_white(image_array[new_row, new_col])):
                    queue.append((new_row, new_col))
    
    return component_pixels

def get_bounding_box(pixels):
    """Get bounding box for a set of pixels"""
    rows = [p[0] for p in pixels]
    cols = [p[1] for p in pixels]
    return min(rows), max(rows), min(cols), max(cols)

def analyze_image(input_path):
    """Analyze an image and show component details"""
    print(f"Analyzing {input_path}...")
    
    # Load image
    image = Image.open(input_path)
    image_array = np.array(image)
    height, width = image_array.shape[:2]
    
    print(f"Image size: {width}x{height}")
    
    # Create visited array to track processed pixels
    visited = np.zeros((height, width), dtype=bool)
    components = []
    
    # Sample some pixels to understand the color distribution
    white_count = 0
    total_pixels = 0
    
    for row in range(0, height, 10):  # Sample every 10th pixel
        for col in range(0, width, 10):
            if is_white(image_array[row, col]):
                white_count += 1
            total_pixels += 1
    
    white_percentage = (white_count / total_pixels) * 100
    print(f"Sampled pixels: {total_pixels}, White pixels: {white_count} ({white_percentage:.1f}%)")
    
    # Try different thresholds
    for threshold in [200, 220, 230, 240, 250]:
        print(f"\\nTrying threshold {threshold}...")
        
        def is_white_thresh(pixel):
            return all(c >= threshold for c in pixel[:3])
        
        visited_thresh = np.zeros((height, width), dtype=bool)
        components_thresh = []
        
        for row in range(height):
            for col in range(width):
                if not visited_thresh[row, col] and not is_white_thresh(image_array[row, col]):
                    component_pixels = []
                    queue = deque([(row, col)])
                    
                    while queue:
                        r, c = queue.popleft()
                        
                        if (r < 0 or r >= height or c < 0 or c >= width or 
                            visited_thresh[r, c] or is_white_thresh(image_array[r, c])):
                            continue
                            
                        visited_thresh[r, c] = True
                        component_pixels.append((r, c))
                        
                        # Add neighboring pixels
                        for dr in [-1, 0, 1]:
                            for dc in [-1, 0, 1]:
                                if dr == 0 and dc == 0:
                                    continue
                                nr, nc = r + dr, c + dc
                                if (0 <= nr < height and 0 <= nc < width and 
                                    not visited_thresh[nr, nc] and 
                                    not is_white_thresh(image_array[nr, nc])):
                                    queue.append((nr, nc))
                    
                    if len(component_pixels) > 100:  # Filter out small noise
                        components_thresh.append(component_pixels)
        
        print(f"  Found {len(components_thresh)} components")
        
        # Show component sizes
        for i, comp in enumerate(components_thresh):
            print(f"    Component {i+1}: {len(comp)} pixels")
    
    return components

def main():
    """Main function"""
    base_dir = "public/images"
    
    # Analyze the problematic image
    print("=" * 60)
    print("ANALYZING FLOWER_MULTI_2.JPG")
    print("=" * 60)
    analyze_image(os.path.join(base_dir, "flower_multi_2.jpg"))

if __name__ == "__main__":
    main()