param([string]$Tools="$env:ANDROID_HOME\build-tools\35.0.0",[string]$Jar="$env:ANDROID_HOME\platforms\android-35\android.jar",[string]$Keys="$PSScriptRoot\..\private")
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$env:Path="$env:JAVA_HOME\bin;$Tools;$env:Path"
function Assert-ExitCode {if ($LASTEXITCODE -ne 0) {throw "Android build step failed with $LASTEXITCODE"}}
New-Item -Type Directory -Force $Keys,build,build\classes,build\dex | Out-Null
if(!(Test-Path "$Keys\release.jks")){
 $b=New-Object byte[] 32
 [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
 [Convert]::ToBase64String($b) | Set-Content -Encoding ascii "$Keys\password"
 keytool -genkeypair -storetype PKCS12 -keystore "$Keys\release.jks" -storepass:file "$Keys\password" -alias table -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Offline Table' -noprompt
 Assert-ExitCode
}
javac -source 8 -target 8 -bootclasspath "$Jar" -d build\classes Main.java
Assert-ExitCode
jar cf build\game.jar -C build\classes .
Assert-ExitCode
d8.bat --min-api 26 --lib "$Jar" --output build\dex build\game.jar
Assert-ExitCode
aapt2 compile --dir res -o build\res.zip
Assert-ExitCode
aapt2 link -I "$Jar" -o build\app.zip --manifest AndroidManifest.xml --version-code 2 --version-name '1.1'  build\res.zip
Assert-ExitCode
jar uf build\app.zip -C build\dex classes.dex -C . assets
Assert-ExitCode
zipalign -f -p 4 build\app.zip build\aligned.apk
Assert-ExitCode
apksigner.bat sign --ks "$Keys\release.jks" --ks-key-alias table --ks-pass "file:$Keys\password" --out build\Ludo-Offline.apk build\aligned.apk
Assert-ExitCode
apksigner.bat verify --verbose build\Ludo-Offline.apk
Assert-ExitCode
aapt dump badging build\Ludo-Offline.apk | Select-Object -First 12

