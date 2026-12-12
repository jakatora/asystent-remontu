#!/usr/bin/env bash
set -euo pipefail
cd "$CM_BUILD_DIR"
trap 'timeout 15s adb logcat -d > android-native-logcat.txt 2>&1 || true' EXIT
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = "1"
curl -fsSL https://get.maestro.mobile.dev | bash
export PATH="$HOME/.maestro/bin:$PATH"
mkdir -p native-screens
maestro test --format junit --output android-diagnostic-welcome.xml scripts/ci/android-layout-welcome.yaml
adb exec-out screencap -p > native-screens/81-adb-app-large-text.png
adb shell dumpsys window > android-window-app-large-text.txt
timeout 20s adb shell am start -W -a android.settings.SETTINGS > android-diagnostic-settings-launch.txt
maestro test --format junit --output android-diagnostic-settings.xml scripts/ci/android-statusbar-settings.yaml
adb exec-out screencap -p > native-screens/83-adb-settings-after-app.png
adb shell dumpsys window > android-window-settings-after-app.txt
adb shell settings put system font_scale 1.0
maestro test --format junit --output android-diagnostic-default.xml scripts/ci/android-statusbar-default.yaml
adb exec-out screencap -p > native-screens/85-adb-app-default-font.png
adb shell dumpsys window > android-window-app-default-font.txt
