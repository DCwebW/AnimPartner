#!/usr/bin/env bash
# Installe l'APK sur l'émulateur démarré et lance les parcours de maestro/.
# Usage : APP_ID=<identifiant> scripts/maestro-android.sh <fichier.apk>
# Captures, journal de l'émulateur et rapport : captures/maestro/.
set -uo pipefail

apk="$1"
: "${APP_ID:?APP_ID manque}"
sortie="$PWD/captures/maestro"
mkdir -p "$sortie"

adb install -r "$apk" || exit 1

# L'écran d'accueil de l'émulateur ne répond pas toujours au démarrage, et son message
# « isn't responding » masque l'app. On coupe ces messages et on ferme celui déjà affiché.
# Si c'est l'app qui se bloque ou se ferme, le parcours échoue et le journal le dit.
adb shell settings put global hide_error_dialogs 1
adb shell am force-stop com.google.android.apps.nexuslauncher

adb logcat -G 16M
adb logcat -c

# Pas de sortie immédiate en cas d'échec : le journal se récupère toujours.
maestro test \
  -e APP_ID="$APP_ID" \
  --format junit --output "$sortie/rapport.xml" \
  --test-output-dir "$sortie/details" \
  maestro/
code=$?

adb logcat -d -v threadtime >"$sortie/logcat.txt"
adb logcat -d -b crash -v threadtime >"$sortie/crash.txt"

node scripts/maestro-bilan.mjs "$sortie/rapport.xml" >"$sortie/bilan.md"
tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}" <"$sortie/bilan.md"

if [ "$code" -ne 0 ]; then
  erreurs="$(cat "$sortie/crash.txt"; grep -iE ' [EF] [^:]*(react|hermes|worklet|reanimated|unknown|libc|AndroidRuntime|DEBUG)[^:]*:| ANR in |has died' "$sortie/logcat.txt")"
  # Ce qui est à l'écran à la fin du dernier parcours : une app bloquée ne laisse pas de trace.
  echo "--- Fenêtre active"
  adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp'
  echo "--- Textes à l'écran"
  maestro hierarchy 2>/dev/null >"$sortie/hierarchie.json"
  grep -oE '"(text|accessibilityText)" *: *"[^"]+"' "$sortie/hierarchie.json" | sort -u | head -60
  echo "--- Traces d'erreur de l'émulateur"
  echo "$erreurs" | head -200
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
    printf '### Traces d’erreur de l’émulateur\n\n```\n%s\n```\n' \
      "$(echo "${erreurs:-Aucune : l’app ne s’est pas fermée.}" | head -80)" >>"$GITHUB_STEP_SUMMARY"
  fi
fi
exit "$code"
