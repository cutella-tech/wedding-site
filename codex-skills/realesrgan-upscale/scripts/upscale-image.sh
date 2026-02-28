#!/usr/bin/env bash
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BOOTSTRAP_SCRIPT="$SKILL_DIR/scripts/bootstrap-runtime.sh"
RUNTIME_DIR="$SKILL_DIR/.runtime/realesrgan"
REPO_DIR="$RUNTIME_DIR/Real-ESRGAN"
VENV_DIR="$RUNTIME_DIR/.venv"

if [[ $# -lt 1 || $# -gt 5 ]]; then
  echo "Usage: $0 INPUT_IMAGE [OUTPUT_DIR] [OUTSCALE] [MODEL_NAME] [SUFFIX]" >&2
  exit 1
fi

INPUT_IMAGE="$1"
OUTPUT_DIR="${2:-$(dirname "$INPUT_IMAGE")/upscaled}"
OUTSCALE="${3:-4}"
MODEL_NAME="${4:-RealESRGAN_x4plus}"
SUFFIX="${5:-mps${OUTSCALE}x}"

"$BOOTSTRAP_SCRIPT"

mkdir -p "$OUTPUT_DIR"

cd "$REPO_DIR"
"$VENV_DIR/bin/python" inference_realesrgan.py \
  -i "$INPUT_IMAGE" \
  -o "$OUTPUT_DIR" \
  -n "$MODEL_NAME" \
  -s "$OUTSCALE" \
  --fp32 \
  --suffix "$SUFFIX"
