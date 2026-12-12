#!/usr/bin/env bash
set -euo pipefail
cd "$CM_BUILD_DIR"
trap 'timeout 15s adb logcat -d > android-native-logcat.txt 2>&1 || true' EXIT
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = "1"
curl -fsSL https://get.maestro.mobile.dev | bash
export PATH="$HOME/.maestro/bin:$PATH"
mkdir -p native-screens
maestro test --format junit --output android-abud-welcome.xml scripts/ci/android-native/01-welcome.yaml
maestro test --format junit --output android-abud-restored.xml scripts/ci/android-abud-restored.yaml
adb exec-out screencap -p > native-screens/93-abud-adb-final.png
