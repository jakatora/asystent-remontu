#!/usr/bin/env bash
set -euo pipefail
# Only the disposable QA emulator is used; collect a baseline outside our app.
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = "1"
mkdir -p native-screens
adb shell wm size > android-system-ui-size.txt
adb shell wm density > android-system-ui-density.txt
adb shell settings get system font_scale > android-system-ui-font-scale.txt
timeout 20s adb shell am start -W -a android.settings.SETTINGS > android-system-ui-launch.txt
sleep 1
adb exec-out screencap -p > native-screens/00-android-system-settings-baseline.png
adb shell dumpsys window > android-system-ui-window.txt
adb shell input keyevent 3
