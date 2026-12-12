#!/usr/bin/env bash
set -euo pipefail
cd "$CM_BUILD_DIR"
trap 'timeout 15s adb logcat -d > android-native-logcat.txt 2>&1 || true' EXIT
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = "1"
curl -fsSL https://get.maestro.mobile.dev | bash
export PATH="$HOME/.maestro/bin:$PATH"
mkdir -p native-screens
status=0
maestro test --format junit --output android-layout-welcome.xml scripts/ci/android-layout-welcome.yaml || status=$?
maestro test --format junit --output android-layout-wizard.xml scripts/ci/android-wizard-ux.yaml || status=$?
maestro test --format junit --output android-layout-panel.xml scripts/ci/android-panel-smoke.yaml || status=$?
exit "$status"
