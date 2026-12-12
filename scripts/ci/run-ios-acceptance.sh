#!/usr/bin/env bash
set -euo pipefail

# Shared by a fresh simulator build and a hash-verified binary retry.
cd "$CM_BUILD_DIR"
curl -fsSL https://get.maestro.mobile.dev | bash
export PATH="$HOME/.maestro/bin:$PATH"
mkdir -p native-screens
if [ "${REMONT_TEST_PANEL_ONLY:-0}" = "1" ]; then
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-welcome-retry.xml scripts/ci/ios-native/01-welcome.yaml
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-panel-smoke.xml scripts/ci/ios-panel-smoke.yaml
  exit 0
fi
if [ "${REMONT_TEST_WIZARD_ONLY:-0}" = "1" ]; then
  # The isolated retry starts with a fresh installation and must finish onboarding.
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-welcome-retry.xml scripts/ci/ios-native/01-welcome.yaml
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-wizard-ux.xml scripts/ci/ios-wizard-ux.yaml
  exit 0
fi
smoke_status=0
maestro --device "$REMONT_SIM_UDID" test --config scripts/ci/ios-native/config.yaml --format junit --output native-smoke.xml scripts/ci/ios-native || smoke_status=$?
maestro --device "$REMONT_SIM_UDID" test --format junit --output native-photo-smoke.xml scripts/ci/ios-managed-photo.yaml
if maestro --device "$REMONT_SIM_UDID" test --format junit --output native-backup-share.xml scripts/ci/ios-backup-share.yaml; then
  python3 scripts/ci/verify-ios-backup-share.py "$REMONT_SIM_UDID" > native-backup-share-verification.json || smoke_status=$?
else
  smoke_status=$?
fi
if [ "${REMONT_TEST_HOUSE_BACKUP:-0}" = "1" ]; then
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-house-backup-share.xml scripts/ci/ios-house-backup-share.yaml
  python3 scripts/ci/verify-ios-backup-share.py "$REMONT_SIM_UDID" --house-backup > native-house-backup-share-verification.json
fi
if [ "${REMONT_TEST_BACKUP_RESTORE:-0}" = "1" ]; then
  python3 scripts/ci/prepare-ios-backup-restore.py "$REMONT_SIM_UDID" remont-qa-ios-import.json
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-backup-restore.xml scripts/ci/ios-backup-restore.yaml
  python3 scripts/ci/verify-ios-backup-restore.py "$REMONT_SIM_UDID" remont-qa-ios-import.json > native-backup-restore-verification.json
fi
maestro --device "$REMONT_SIM_UDID" test --format junit --output native-wizard-ux.xml scripts/ci/ios-wizard-ux.yaml || smoke_status=$?
maestro --device "$REMONT_SIM_UDID" test --format junit --output native-panel-smoke.xml scripts/ci/ios-panel-smoke.yaml || smoke_status=$?
if [ "${REMONT_TEST_RETAIL:-0}" = "1" ]; then
  # This is the disposable simulator created above, with synthetic fixtures only.
  # Keep the earlier backup/restore evidence; use a clean app for live retail UI.
  test -n "$REMONT_SIM_UDID"
  test -d simulator-build/Build/Products/Release-iphonesimulator/AsystentRemontu.app
  xcrun simctl uninstall "$REMONT_SIM_UDID" app.replit.remontasystent
  xcrun simctl install "$REMONT_SIM_UDID" simulator-build/Build/Products/Release-iphonesimulator/AsystentRemontu.app
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-retail-welcome.xml scripts/ci/ios-native/01-welcome.yaml
  if maestro --device "$REMONT_SIM_UDID" test --format junit --output native-retail-arsen.xml scripts/ci/ios-retail-arsen.yaml; then
    maestro --device "$REMONT_SIM_UDID" test --format junit --output native-retail-bat.xml scripts/ci/ios-retail-bat.yaml || smoke_status=$?
  else
    smoke_status=$?
  fi
fi
if [ "${REMONT_TEST_CURRENT_CLOCK:-0}" = "1" ]; then
  # Reset only the disposable simulator, after preserving all earlier evidence.
  test -n "$REMONT_SIM_UDID"
  test -d simulator-build/Build/Products/Release-iphonesimulator/AsystentRemontu.app
  xcrun simctl uninstall "$REMONT_SIM_UDID" app.replit.remontasystent
  xcrun simctl install "$REMONT_SIM_UDID" simulator-build/Build/Products/Release-iphonesimulator/AsystentRemontu.app
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-clock-welcome.xml scripts/ci/ios-native/01-welcome.yaml
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-current-clock.xml scripts/ci/ios-current-clock.yaml || smoke_status=$?
fi
if [ "${REMONT_TEST_EMPTY_BUDGET:-0}" = "1" ]; then
  test -n "$REMONT_SIM_UDID"
  test -d simulator-build/Build/Products/Release-iphonesimulator/AsystentRemontu.app
  xcrun simctl uninstall "$REMONT_SIM_UDID" app.replit.remontasystent
  xcrun simctl install "$REMONT_SIM_UDID" simulator-build/Build/Products/Release-iphonesimulator/AsystentRemontu.app
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-empty-budget-welcome.xml scripts/ci/ios-native/01-welcome.yaml
  maestro --device "$REMONT_SIM_UDID" test --format junit --output native-empty-budget.xml scripts/ci/ios-empty-budget.yaml || smoke_status=$?
fi
exit "$smoke_status"
