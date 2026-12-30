#!/usr/bin/env python3
"""Compile the DeskBot expression player for the standalone character lab."""

from __future__ import annotations

import hashlib
import importlib.util
import os
from pathlib import Path
import shutil
import subprocess


ROOT = Path(__file__).resolve().parents[1]
BOARD = ROOT / "firmware/body/main/boards/esp_vocat"
WASM_SIGNATURE = b"\x00asm"


def compiler_path(override: str | None = None) -> Path:
    configured = override or os.environ.get("DESKBOT_ZIG")
    if configured:
        path = Path(configured).expanduser()
        if path.is_file():
            return path.resolve()
        if resolved := shutil.which(configured):
            return Path(resolved).resolve()
        raise ValueError(f"Zig compiler does not exist: {configured}")
    installed = importlib.util.find_spec("ziglang")
    if installed and installed.origin:
        binary = Path(installed.origin).parent / ("zig.exe" if os.name == "nt" else "zig")
        if binary.is_file():
            return binary
    if found := shutil.which("zig"):
        return Path(found).resolve()
    raise ValueError("Install ziglang==0.15.2, add zig to PATH, or set DESKBOT_ZIG.")


def command_for(compiler: Path, output: Path, target: str, motion_header_dir: Path) -> list[str]:
    if target != "face":
        raise ValueError("Expected the character player")
    return [
        str(compiler), "c++", "-target", "wasm32-wasi", "-mexec-model=reactor",
        "-std=c++17", "-fno-exceptions", "-fno-rtti", "-Wall", "-Wextra", "-Werror",
        "-Oz", "-s", "-I", str(motion_header_dir), "-I", str(BOARD),
        "-DDESKBOT_FACE_RASTER=1", "-DDESKBOT_CHARACTER=1",
        str(ROOT / "scripts/face_wasm.cc"), "-o", str(output),
    ]


def build(output: Path, *, target: str = "face", zig: str | None = None,
          motion_header_dir: Path) -> dict[str, str | int]:
    compiler = compiler_path(zig)
    output = output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    process = subprocess.run(command_for(compiler, output, target, motion_header_dir), cwd=ROOT, text=True,
                             encoding="utf-8", errors="replace", capture_output=True, timeout=180)
    if process.returncode:
        output.unlink(missing_ok=True)
        raise ValueError((process.stderr + process.stdout).strip() or f"{target} WebAssembly build failed.")
    data = output.read_bytes()
    if not data.startswith(WASM_SIGNATURE):
        output.unlink(missing_ok=True)
        raise ValueError("Zig returned a file without the WebAssembly signature.")
    return {
        "compiler": str(compiler),
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "output": str(output),
    }
