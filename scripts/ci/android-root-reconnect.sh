REMONT_ROOT_READY=0
test "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" = 1
for REMONT_ROOT_ATTEMPT in 1 2 3; do
  # adbd can close the transport while restarting successfully as root.
  # The observed exit code alone is not proof; reconnect and verify uid 0.
  adb root || true
  if timeout 60s adb wait-for-device && [ "$(timeout 10s adb shell id -u | tr -d '\r')" = 0 ]; then
    REMONT_ROOT_READY=1
    break
  fi
  sleep 2
done
test "$REMONT_ROOT_READY" = 1
