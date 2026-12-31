$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
if((node -p "process.platform + process.arch") -ne 'win32x64'){throw 'Use Node.js x64 on Windows'}
$build=Join-Path (Get-Location) 'dist'
$stage=Join-Path $build ('desktop-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force "$stage/runtime","$stage/node_modules/lucide/dist/umd","$stage/licenses" | Out-Null
$v='1.0.3405.78'
if(!(Test-Path dist/webview.zip)){
 Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$v/microsoft.web.webview2.$v.nupkg" -OutFile dist/webview.zip
}
if((Get-FileHash dist/webview.zip).Hash -ne 'D035807B2AABA871E8C014759626F566E96934E6CE6F0587056EE81D5228C373'){throw 'WebView2 SDK checksum mismatch'}
if(!(Test-Path dist/wv)){Expand-Archive dist/webview.zip dist/wv}
$lib='dist\wv\lib\net462'
Copy-Item "$lib/Microsoft.Web.WebView2.Core.dll","$lib/Microsoft.Web.WebView2.WinForms.dll",dist/wv/build/native/x64/WebView2Loader.dll,dist/wv/LICENSE.txt,dist/wv/NOTICE.txt $stage
Copy-Item desktop/host.js,web,vendor,LICENSE,package.json,catalog.js,bank-store.js,engine.js,questions.js,server.js -Destination $stage -Recurse
Copy-Item node_modules/lucide/dist/umd/lucide.min.js "$stage/node_modules/lucide/dist/umd"
Copy-Item (Get-Command node.exe).Source "$stage/runtime"
$nv=node -v
$license="$build/node-$nv.txt"
if(!(Test-Path $license)){Invoke-WebRequest "https://raw.githubusercontent.com/nodejs/node/$nv/LICENSE" -OutFile $license}
Copy-Item $license "$stage/runtime/NODE-LICENSE.txt"
Get-ChildItem node_modules -Recurse -File -Include LICENSE*,NOTICE* | ForEach-Object {
 $name=$_.FullName.Substring((Resolve-Path node_modules).Path.Length+1).Replace('\','_')
 Copy-Item -LiteralPath $_.FullName -Destination "$stage/licenses/$name"
}
node desktop/bundle.js $stage
if($LASTEXITCODE){throw 'MCP build failed'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=$stage+'.zip'
[IO.Compression.ZipFile]::CreateFromDirectory($stage,$zip,[IO.Compression.CompressionLevel]::Fastest,$false)
$id=(Get-FileHash $zip).Hash.Substring(0,12)
"static class Build { public const string Id = `"$id`"; }" | Set-Content dist/Build.cs -Encoding ascii
New-Item -ItemType Directory -Force "$build\Windows" | Out-Null
$out="$build\Windows\Bianzhi.exe"
& "$env:SystemRoot\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /optimize+ /win32icon:desktop\app.ico "/out:$out" "/resource:$zip,bundle" /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll "/r:$lib/Microsoft.Web.WebView2.Core.dll" "/r:$lib/Microsoft.Web.WebView2.WinForms.dll" desktop\Desktop.cs dist\Build.cs
if($LASTEXITCODE){throw 'C# build failed'}
Get-Item $out | Select-Object FullName,Length
