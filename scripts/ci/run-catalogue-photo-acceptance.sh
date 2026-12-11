set -euo pipefail
cd "$CM_BUILD_DIR"
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = 1
trap 'timeout 15s adb logcat -d > android-native-logcat.txt 2>&1 || true' EXIT
curl -fsSL https://get.maestro.mobile.dev | bash
export PATH="$HOME/.maestro/bin:$PATH"
mkdir -p native-screens
for index in 01 02 03 04 05 06 07 08 09; do
  adb shell am force-stop pl.asystentremontu.app
  test "$(adb shell pm clear pl.asystentremontu.app | tr -d '\r')" = Success
  maestro test --format junit --output "android-photo-welcome-$index.xml" scripts/ci/android-native/01-welcome.yaml
  maestro test --format junit --output "android-catalogue-photo-$index.xml" "scripts/ci/android-catalogue-photo-$index.yaml"
done
