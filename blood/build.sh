#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
"${BLOOD_BIN:-blood}" build dynastia --target wasm32-unknown-unknown --emit cdylib --emit-header api.h --opt 2 -o simulation.wasm --offline
python3 embed.py
