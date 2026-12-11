set -euo pipefail
cd "$CM_BUILD_DIR"
trap 'timeout 15s adb logcat -d > android-native-logcat.txt 2>&1 || true' EXIT
curl -fsSL https://get.maestro.mobile.dev | bash
export PATH="$HOME/.maestro/bin:$PATH"
mkdir -p native-screens
maestro test --format junit --output android-retail-welcome.xml scripts/ci/android-native/01-welcome.yaml
maestro test --format junit --output android-retail-arsen.xml scripts/ci/android-retail-arsen.yaml
maestro test --format junit --output android-retail-bat.xml scripts/ci/android-retail-bat.yaml
