set -euo pipefail
cd "$CM_BUILD_DIR"
# Only clear the synthetic acceptance data on a disposable Android emulator.
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = 1
adb shell am force-stop pl.asystentremontu.app
test "$(adb shell pm clear pl.asystentremontu.app | tr -d '\r')" = Success
maestro test --format junit --output android-retail-welcome.xml scripts/ci/android-native/01-welcome.yaml
maestro test --format junit --output android-retail-arsen.xml scripts/ci/android-retail-arsen.yaml
maestro test --format junit --output android-retail-bat.xml scripts/ci/android-retail-bat.yaml
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = 1
adb shell am force-stop pl.asystentremontu.app
test "$(adb shell pm clear pl.asystentremontu.app | tr -d '\r')" = Success
maestro test --format junit --output android-gliwice-welcome.xml scripts/ci/android-native/01-welcome.yaml
maestro test --format junit --output android-gliwice-offer.xml scripts/ci/android-gliwice-offer.yaml
