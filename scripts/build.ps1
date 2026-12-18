#Requires -Version 7.4
param([string]$ConfigPath = (Join-Path $PSScriptRoot '../config.local.json'))

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (!(Test-Path -LiteralPath $ConfigPath -PathType Leaf)) {
    throw 'Missing local build config. Copy config.example.json to config.local.json.'
}

$config = Get-Content -Raw -LiteralPath $ConfigPath | ConvertFrom-Json
foreach ($key in @('compiler', 'flags')) {
    if (!$config.$key -or !(Test-Path -LiteralPath $config.$key -PathType Leaf)) {
        throw "Missing or invalid Papyrus ${key} path in local config."
    }
}
if ($config.importDirectories -isnot [array] -or !$config.importDirectories.Count) {
    throw 'Set importDirectories to the ordered Papyrus import directories.'
}
foreach ($import in $config.importDirectories) {
    if (!$import -or !(Test-Path -LiteralPath $import -PathType Container)) {
        throw "Papyrus import directory unavailable: $import"
    }
}

$sourceRoot = Join-Path $root 'Source/Scripts'
$sources = @(Get-ChildItem -LiteralPath $sourceRoot -Filter '*.psc' -File | Sort-Object Name)
if (!$sources.Count) {
    throw 'No Papyrus sources to build. Add project .psc files under Source/Scripts.'
}
$plugin = Join-Path $root 'Data/SkyrimNetJobs.esp'
if (!(Test-Path -LiteralPath $plugin -PathType Leaf)) {
    throw 'Missing authored plugin: Data/SkyrimNetJobs.esp'
}

$compiler = (Resolve-Path -LiteralPath $config.compiler).Path
$flags = (Resolve-Path -LiteralPath $config.flags).Path
$imports = @($sourceRoot) + @($config.importDirectories | ForEach-Object {
    (Resolve-Path -LiteralPath $_).Path
})
$dist = Join-Path $root 'dist'
$null = New-Item -ItemType Directory -Force -Path $dist
$stage = Join-Path $dist ([guid]::NewGuid().ToString())
$compiled = Join-Path $stage 'Scripts'
$stagedSources = Join-Path $stage 'Source/Scripts'
$archive = "$stage.zip"
try {
    $null = New-Item -ItemType Directory -Path $compiled, $stagedSources -Force
    Copy-Item -LiteralPath $plugin -Destination $stage
    foreach ($source in $sources) {
        $global:LASTEXITCODE = 0
        & $compiler $source.FullName "-f=$flags" "-i=$($imports -join ';')" "-o=$compiled"
        if ($LASTEXITCODE -ne 0) {
            throw "Papyrus compiler failed for $($source.Name) (exit $LASTEXITCODE)."
        }
        $pex = Join-Path $compiled "$($source.BaseName).pex"
        if (!(Test-Path -LiteralPath $pex -PathType Leaf) -or !(Get-Item -LiteralPath $pex).Length) {
            throw "Compiler did not produce a nonempty $($source.BaseName).pex."
        }
        Copy-Item -LiteralPath $source.FullName -Destination $stagedSources
    }
    $expected = @('SkyrimNetJobs.esp') + @($sources | ForEach-Object {
        "Source/Scripts/$($_.Name)"
        "Scripts/$($_.BaseName).pex"
    })
    [IO.Compression.ZipFile]::CreateFromDirectory($stage, $archive)
    $zip = [IO.Compression.ZipFile]::OpenRead($archive)
    try {
        $entries = $zip.Entries | ForEach-Object { $_.FullName.Replace('\', '/') }
        if (Compare-Object $expected $entries) {
            throw 'Unexpected files in the staged MO2 archive.'
        }
    } finally {
        $zip.Dispose()
    }
    $package = Join-Path $dist 'SkyrimNetJobs.zip'
    [IO.File]::Move($archive, $package, $true)
    Write-Output "MO2 archive: $package"
} finally {
    # Both paths are children of this checkout's dist folder and use a generated GUID.
    if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Recurse -Force }
    if (Test-Path -LiteralPath $archive) { Remove-Item -LiteralPath $archive -Force }
}
