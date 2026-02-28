#!/usr/bin/env bash
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RUNTIME_DIR="$SKILL_DIR/.runtime/realesrgan"
REPO_DIR="$RUNTIME_DIR/Real-ESRGAN"
VENV_DIR="$RUNTIME_DIR/.venv"
PYTHON_BIN="${PYTHON_BIN:-python3}"

mkdir -p "$RUNTIME_DIR"

if [[ ! -d "$REPO_DIR/.git" ]]; then
  git clone --depth 1 https://github.com/xinntao/Real-ESRGAN.git "$REPO_DIR"
fi

if [[ ! -x "$VENV_DIR/bin/python" ]]; then
  "$PYTHON_BIN" -m venv "$VENV_DIR"
fi

"$VENV_DIR/bin/python" -m pip install --upgrade pip setuptools wheel
"$VENV_DIR/bin/python" -m pip install torch torchvision basicsr opencv-python
"$VENV_DIR/bin/python" -m pip install -e "$REPO_DIR" --no-deps

"$VENV_DIR/bin/python" - <<PY
from pathlib import Path

repo_dir = Path(r"$REPO_DIR")

degradations = repo_dir.parent / ".venv" / "lib"
site_packages = sorted(degradations.glob("python*/site-packages"))
if not site_packages:
    raise SystemExit("Could not locate site-packages inside the Real-ESRGAN runtime venv.")

degradations_py = site_packages[0] / "basicsr" / "data" / "degradations.py"
text = degradations_py.read_text()
old = "from torchvision.transforms.functional_tensor import rgb_to_grayscale"
new = "from torchvision.transforms.functional import rgb_to_grayscale"
if old in text:
    degradations_py.write_text(text.replace(old, new))

utils_py = repo_dir / "realesrgan" / "utils.py"
text = utils_py.read_text()
old_block = """        # initialize model\n        if gpu_id:\n            self.device = torch.device(\n                f'cuda:{gpu_id}' if torch.cuda.is_available() else 'cpu') if device is None else device\n        else:\n            self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu') if device is None else device\n"""
new_block = """        def _default_device():\n            if torch.cuda.is_available():\n                return torch.device(f'cuda:{gpu_id}') if gpu_id is not None else torch.device('cuda')\n            if hasattr(torch.backends, 'mps') and torch.backends.mps.is_available():\n                return torch.device('mps')\n            return torch.device('cpu')\n\n        # initialize model\n        self.device = _default_device() if device is None else device\n        if self.device.type == 'mps':\n            self.half = False\n"""
if old_block in text:
    utils_py.write_text(text.replace(old_block, new_block))
PY

echo "Runtime ready at $RUNTIME_DIR"
