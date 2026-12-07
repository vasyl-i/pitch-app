#!/usr/bin/env bash
# Captures raw App Store screenshots from the iOS simulator, for every language
# in headlines.json. Then run compose.mjs to frame them.
#
# Needs a Release simulator build with a temporary screenshot mode, removed
# after each round, so add it back first:
#  - a deep-link handler for app.anya.eargym://shot/<screen>?lang=<code> that
#    calls setAppLanguage, seeds mock data and navigates. Screens: welcome
#    (Onboarding > Welcome), exercise (MelodyPractice twinkle, intro: false),
#    home (HomeTab), lowest (RedetectLow), exercises (ExercisesTab).
#  - a local guest login (MMKV 'auth-guest' = true), a completed onboarding,
#    a vocal range, a level, 5 days of sessions, and half of today's plan done.
#  - fake mic frames from micBroker.acquireMic: silence, a glide down to C#3,
#    then C#3 held with a slight wobble. Skip MicCalibrationGate and the
#    headphones prompt.
#   EXPO_PUBLIC_SCREENSHOTS=1 npx expo run:ios --configuration Release --device <udid>
# Store data on the simulator is replaced, so never use a real account there.
#
#   scripts/screenshots/capture.sh <rawDir> [lang…]
set -euo pipefail

RAW="${1:?usage: capture.sh <rawDir> [lang…]}"; shift || true
DEVICE="${DEVICE:-booted}"  # a simulator UDID, or the booted one
BUNDLE="app.anya.eargym"
HERE="$(cd "$(dirname "$0")" && pwd)"

LANGS=("$@")
if [ ${#LANGS[@]} -eq 0 ]; then
  LANGS=($(node -e "console.log(Object.keys(require('$HERE/headlines.json')).filter(k=>!k.startsWith('_')).join(' '))"))
fi
SCREENS=(welcome exercise home lowest exercises)
# seconds to wait after opening each screen (exercise: playhead on the first notes; lowest: a long held line)
WAITS=(3 4 4 3 3)

[ "$DEVICE" = booted ] || xcrun simctl boot "$DEVICE" 2>/dev/null || true
xcrun simctl status_bar "$DEVICE" override --time 9:41 --dataNetwork wifi --wifiBars 3 --cellularMode active --cellularBars 4 --batteryState discharging --batteryLevel 100
xcrun simctl privacy "$DEVICE" grant microphone "$BUNDLE" || true

for lang in "${LANGS[@]}"; do
  mkdir -p "$RAW/$lang"
  for i in "${!SCREENS[@]}"; do
    screen="${SCREENS[$i]}"
    xcrun simctl openurl "$DEVICE" "$BUNDLE://shot/$screen?lang=$lang"
    sleep "${WAITS[$i]}"
    xcrun simctl io "$DEVICE" screenshot --type=png "$RAW/$lang/$((i + 1))-$screen.png" >/dev/null 2>&1
    echo "$lang $screen"
  done
done
