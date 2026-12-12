#!/bin/bash
# Installe l'APK publié sur un émulateur Android, lance l'app, remplit l'étape 1 et choisit une question, puis prend des captures.
set -x
mkdir -p preuves
curl -sSL -o app.apk https://github.com/jingw-sketch/tes-miroirs/releases/download/essai-android/tes-miroirs.apk
adb install -r app.apk > preuves/installation.txt 2>&1; cat preuves/installation.txt
adb shell am start -W -n fr.tesmiroirs.app/.MainActivity > preuves/lancement.txt 2>&1; cat preuves/lancement.txt
sleep 25
adb exec-out screencap -p > preuves/1-ouverture.png
PID=$(adb shell pidof fr.tesmiroirs.app | tr -d '\r'); echo "pid=$PID"
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
node mobile/verifier-webview.js > preuves/parcours.txt 2>&1; cat preuves/parcours.txt
adb exec-out screencap -p > preuves/3-fin.png
adb shell input keyevent KEYCODE_BACK; sleep 3; adb exec-out screencap -p > preuves/4-retour.png
adb logcat -d | grep -iE "Capacitor|chromium|AndroidRuntime" | tail -200 > preuves/journal.txt
