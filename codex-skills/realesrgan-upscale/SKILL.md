---
name: realesrgan-upscale
description: Upscale local images with the open-source Real-ESRGAN model stack, including Apple Silicon GPU execution through PyTorch MPS. Use when an image is too soft or too small for a website background, hero image, print mockup, or any other large-format placement and Codex should bootstrap a reusable local upscaling runtime instead of relying on proprietary tools or ad hoc web services.
---

# Real-ESRGAN Upscale

Use this skill to install and run a reusable local Real-ESRGAN workflow for image upscaling.

Prefer the bundled scripts over hand-written setup steps.

## Quick Start

Run:

```bash
/Users/martakakol/.codex/skills/realesrgan-upscale/scripts/upscale-image.sh "/absolute/path/to/input.png"
```

This bootstraps the runtime on first use, downloads the Real-ESRGAN model weights, and writes a 4x upscaled image into a sibling `upscaled/` directory.

Use the optional arguments when needed:

```bash
/Users/martakakol/.codex/skills/realesrgan-upscale/scripts/upscale-image.sh INPUT_IMAGE OUTPUT_DIR OUTSCALE MODEL_NAME SUFFIX
```

Defaults:

- `OUTSCALE=4`
- `MODEL_NAME=RealESRGAN_x4plus`
- `SUFFIX=mps4x`

## Choose Settings

- Use `RealESRGAN_x4plus` for photographic images and general website artwork.
- Use `OUTSCALE=2` when the source is already fairly large and only needs a moderate lift.
- Use `OUTSCALE=4` when the source needs to cover a wide background or other large-format surface.
- Keep `--fp32` through the bundled script on Apple Silicon. The skill patches Real-ESRGAN to prefer `mps` and disables half precision there for stability.

## Runtime Behavior

- Install Real-ESRGAN into `realesrgan-upscale/.runtime/realesrgan`.
- Create a dedicated virtualenv inside the runtime folder.
- Install `torch`, `torchvision`, `basicsr`, and `opencv-python`.
- Patch Real-ESRGAN device selection from `CUDA -> CPU` to `CUDA -> MPS -> CPU`.
- Patch the `basicsr` import that breaks against current `torchvision` wheels.

## Use Output Well

- Check the output dimensions with `sips -g pixelWidth -g pixelHeight`.
- Convert the upscaled PNG to a compressed JPEG when the result is intended for a web background.
- Keep the original input file. Do not overwrite it.

## Scripts

- `scripts/bootstrap-runtime.sh`
  Prepare the reusable Real-ESRGAN runtime and apply the Apple Silicon compatibility patches.
- `scripts/upscale-image.sh`
  Run the end-to-end upscaling workflow against a local image.

When the user asks to upscale an image locally, use this skill and prefer the bundled scripts instead of rebuilding the environment by hand.
