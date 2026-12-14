#!/bin/bash
# Installe l'APK publié sur un émulateur Android, lance l'app, remplit l'étape 1 et choisit une question, puis prend des captures.
set -x
mkdir -p preuves
curl -sSL -o app.apk https://github.com/jingw-sketch/tes-miroirs/releases/download/essai-android/tes-miroirs.apk
adb install -r app.apk > preuves/installation.txt 2>&1; cat preuves/installation.txt
if [ "$MODE" = agenda ]; then adb shell pm grant fr.tesmiroirs.app android.permission.READ_CALENDAR; adb shell pm grant fr.tesmiroirs.app android.permission.WRITE_CALENDAR; fi
adb shell am start -W -n fr.tesmiroirs.app/.MainActivity > preuves/lancement.txt 2>&1; cat preuves/lancement.txt
sleep 25
adb exec-out screencap -p > preuves/1-ouverture.png
PID=$(adb shell pidof fr.tesmiroirs.app | tr -d '\r'); echo "pid=$PID"
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
if [ "$MODE" = agenda ]; then node mobile/verifier-agenda.js > preuves/parcours.txt 2>&1; elif [ "$MODE" = deux ]; then node mobile/verifier-deux.js > preuves/parcours.txt 2>&1; elif [ "$MODE" = avis ]; then node mobile/verifier-avis.js > preuves/parcours.txt 2>&1; else node mobile/verifier-webview.js > preuves/parcours.txt 2>&1; fi; cat preuves/parcours.txt
adb exec-out screencap -p > preuves/4-fin.png
adb logcat -d | grep -iE "Capacitor|chromium|AndroidRuntime" | tail -200 > preuves/journal.txt
