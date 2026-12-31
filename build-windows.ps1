$ErrorActionPreference='Stop'
& "$env:SystemRoot\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:anycpu /out:"$PSScriptRoot\Ludo Offline.exe" "$PSScriptRoot\Windows.cs"
if($LASTEXITCODE -ne 0){throw 'Windows launcher build failed'}
