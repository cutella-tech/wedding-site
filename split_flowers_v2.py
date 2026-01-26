#!/usr/bin/env python3
"""
Split multi-flower images into individual flower images.
Uses different thresholds for different images to get optimal separation.
"""

import os
from PIL import Image
import numpy as np
from collections import deque

def is_white(pixel, threshold=240):
    """Check if a pixel is considered white (background)"""
    return all(c >= threshold for c in pixel[:3])

def flood_fill(image_array, visited, start_row, start_col, threshold=240):
    """Find connected component using flood fill"""
    height, width = image_array.shape[:2]
    component_pixels = []
    queue = deque([(start_row, start_col)])
    
    while queue:
        row, col = queue.popleft()
        
        if (row < 0 or row >= height or col < 0 or col >= width or 
            visited[row, col] or is_white(image_array[row, col], threshold)):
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
                    not is_white(image_array[new_row, new_col], threshold)):
                    queue.append((new_row, new_col))
    
    return component_pixels

def get_bounding_box(pixels):
    """Get bounding box for a set of pixels"""
    rows = [p[0] for p in pixels]
    cols = [p[1] for p in pixels]
    return min(rows), max(rows), min(cols), max(cols)

def split_flower_image(input_path, output_dir, output_prefix, expected_count=None, start_number=1, white_threshold=240):
    """
    Split a multi-flower image into individual flower images.
    
    Args:
        input_path: Path to input image
        output_dir: Directory to save output images
        output_prefix: Prefix for output filenames (e.g., "flower-decor")
        expected_count: Expected number of flowers (for validation)
        start_number: Starting number for output files (default: 1)
        white_threshold: Threshold for white pixel detection (default: 240)
    """
    print(f"Processing {input_path}...")
    print(f"Using white threshold: {white_threshold}")
    
    # Load image
    image = Image.open(input_path)
    image_array = np.array(image)
    height, width = image_array.shape[:2]
    
    # Create visited array to track processed pixels
    visited = np.zeros((height, width), dtype=bool)
    components = []
    
    # Find connected components
    for row in range(height):
        for col in range(width):
            if not visited[row, col] and not is_white(image_array[row, col], white_threshold):
                component_pixels = flood_fill(image_array, visited, row, col, white_threshold)
                if len(component_pixels) > 100:  # Filter out small noise
                    components.append(component_pixels)
    
    print(f"Found {len(components)} components")
    
    if expected_count and len(components) != expected_count:
        print(f"Warning: Expected {expected_count} flowers but found {len(components)}")
        
        # If we found too few components, try a more lenient threshold
        if len(components) < expected_count * 0.75:
            print("Trying with more lenient threshold...")
            visited = np.zeros((height, width), dtype=bool)
            components = []
            
            for row in range(height):
                for col in range(width):
                    if not visited[row, col] and not is_white(image_array[row, col], 200):
                        component_pixels = flood_fill(image_array, visited, row, col, 200)
                        if len(component_pixels) > 100:  # Filter out small noise
                            components.append(component_pixels)
            
            print(f"With lenient threshold: Found {len(components)} components")
    
    # Sort components by size (largest first) for consistent ordering
    components.sort(key=len, reverse=True)
    
    # Create output directory if it doesn't exist
    os.makedirs(output_dir, exist_ok=True)
    
    # Extract and save each component
    saved_files = []
    for i, component_pixels in enumerate(components):
        min_row, max_row, min_col, max_col = get_bounding_box(component_pixels)
        
        # Add some padding
        padding = 10
        min_row = max(0, min_row - padding)
        max_row = min(height, max_row + padding)
        min_col = max(0, min_col - padding)
        max_col = min(width, max_col + padding)
        
        # Extract the flower region
        flower_region = image.crop((min_col, min_row, max_col + 1, max_row + 1))
        
        # Save the flower
        file_number = start_number + i
        output_path = os.path.join(output_dir, f"{output_prefix}-{file_number}.png")
        flower_region.save(output_path, "PNG")
        saved_files.append(output_path)
        print(f"Saved {output_path}")
    
    return saved_files

def main():
    """Main function to process both multi-flower images"""
    base_dir = "public/images"
    
    # Process florals_multi.jpg (should have 5 flowers) - use default threshold
    print("=" * 50)
    print("Processing florals_multi.jpg (expecting 5 flowers)")
    print("=" * 50)
    flowers_1_5 = split_flower_image(
        os.path.join(base_dir, "florals_multi.jpg"),
        base_dir,
        "flower-decor",
        expected_count=5,
        start_number=1,
        white_threshold=240
    )
    
    print(f"\nGenerated files: {flowers_1_5}")
    
    # Process flower_multi_2.jpg (should have 4 flowers) - use lower threshold for better separation
    print("\n" + "=" * 50)
    print("Processing flower_multi_2.jpg (expecting 4 flowers)")
    print("=" * 50)
    flowers_6_9 = split_flower_image(
        os.path.join(base_dir, "flower_multi_2.jpg"),
        base_dir,
        "flower-decor",
        expected_count=4,
        start_number=6,
        white_threshold=200  # Lower threshold for better separation
    )
    
    print(f"\nGenerated files: {flowers_6_9}")
    
    # Create symlinks for floral_05 and floral_06
    print("\n" + "=" * 50)
    print("Creating symlinks")
    print("=" * 50)
    
    symlinks = [
        ("public/images/floral_05.png", "public/images/flower-decor-5.png"),
        ("public/images/floral_06.png", "public/images/flower-decor-6.png")
    ]
    
    for symlink_path, target_path in symlinks:
        if os.path.exists(symlink_path):
            os.remove(symlink_path)  # Remove old file
        os.symlink(os.path.basename(target_path), symlink_path)
        print(f"Created symlink: {symlink_path} -> {os.path.basename(target_path)}")
    
    print("\n" + "=" * 50)
    print("Processing complete!")
    print("=" * 50)
    
    all_flowers = flowers_1_5 + flowers_6_9
    print(f"Total flower images created: {len(all_flowers)}")
    print("All files:", all_flowers)

if __name__ == "__main__":
    main()