#!/usr/bin/env python3
"""
Manually split one of the large components from flower_multi_2 into two parts.
Based on the analysis, the top-right and bottom-right sections contain two flowers each.
"""

import os
from PIL import Image
import numpy as np

def main():
    """Manually split the problematic component"""
    base_dir = "public/images"
    
    # Load the original second image to manually split
    original_image = Image.open(os.path.join(base_dir, "flower_multi_2.jpg"))
    
    # Based on the image analysis, let's split the image into 4 quadrants manually
    width, height = original_image.size
    print(f"Original image size: {width}x{height}")
    
    # Split into 4 roughly equal quadrants
    half_width = width // 2
    half_height = height // 2
    
    # Define the 4 quadrants with some overlap/padding
    quadrants = [
        # Top-left (single flower)
        (0, 0, half_width, half_height + 50),
        # Top-right (two flowers - split vertically)  
        (half_width - 50, 0, width, half_height + 100),
        # Bottom-left (single flower)
        (0, half_height - 50, half_width, height),
        # Bottom-right (two flowers - split vertically)
        (half_width - 50, half_height, width, height)
    ]
    
    print("Manual quadrant extraction:")
    for i, (left, top, right, bottom) in enumerate(quadrants):
        # Extract the quadrant
        quadrant = original_image.crop((left, top, right, bottom))
        
        # Save as flower-decor-6, 7, 8, 9
        output_path = os.path.join(base_dir, f"flower-decor-{6+i}.png")
        quadrant.save(output_path, "PNG")
        print(f"Saved {output_path} (region: {left},{top},{right},{bottom})")
    
    print("\nManual split complete!")

if __name__ == "__main__":
    main()