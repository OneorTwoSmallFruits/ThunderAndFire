<#
按质量批量压缩图片（jpg / jpeg / png），结果放进新建的子文件夹，原图不动。

用法（在图片所在目录打开 PowerShell）：
    powershell -ExecutionPolicy Bypass -File .\compress-images.ps1
    powershell -ExecutionPolicy Bypass -File .\compress-images.ps1 -Path D:\photos
    powershell -ExecutionPolicy Bypass -File .\compress-images.ps1 -Quality 6      # jpg 质量 2(最好)-31(最差)，默认4
    powershell -ExecutionPolicy Bypass -File .\compress-images.ps1 -PngMode lossy # png 用256色调色板，体积更小
    powershell -ExecutionPolicy Bypass -File .\compress-images.ps1 -PngToJpeg     # 无透明通道的 png 直接转 jpg，最省体积
    powershell -ExecutionPolicy Bypass -File .\compress-images.ps1 -Recurse       # 连子目录一起处理
#>
param(
    [string]$Path = $PSScriptRoot,
    [int]$Quality = 4,
    [ValidateSet('lossless', 'lossy')][string]$PngMode = 'lossless',
    [switch]$PngToJpeg,
    [switch]$Recurse
)

$ErrorActionPreference = 'Stop'

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) { $ffmpeg = 'C:\Program Files\ffmpeg\bin\ffmpeg.exe' }
if (-not (Test-Path -LiteralPath $ffmpeg)) { throw '未找到 ffmpeg，请先安装或加入 PATH。' }
$ffprobe = Join-Path (Split-Path $ffmpeg -Parent) 'ffprobe.exe'

$root = (Resolve-Path -LiteralPath $Path).Path
$files = Get-ChildItem -LiteralPath $root -File -Recurse:$Recurse |
    Where-Object { $_.Extension -match '^\.(jpe?g|png)$' } |
    Where-Object { $_.DirectoryName -notmatch '\\compressed(_.+)?$' } |
    Sort-Object FullName

if (-not $files) {
    Write-Host "目录里没有 jpg / png 图片：$root" -ForegroundColor Yellow
    return
}

# 输出目录：不覆盖已有结果
$out = Join-Path $root 'compressed'
$n = 2
while (Test-Path -LiteralPath $out) {
    $out = Join-Path $root ('compressed_{0}' -f $n)
    $n++
}
New-Item -ItemType Directory -Path $out | Out-Null

$rows = @()
$sumBefore = 0L
$sumAfter = 0L

foreach ($f in $files) {
    $isPng = $f.Extension -ieq '.png'

    if ($Recurse) {
        $rel = $f.FullName.Substring($root.Length).TrimStart('\')
        $dst = Join-Path $out $rel
        $dir = Split-Path $dst -Parent
        if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    }
    else {
        $dst = Join-Path $out $f.Name
    }

    $tmp = Join-Path $env:TEMP ('cv_{0}{1}' -f [guid]::NewGuid().ToString('N'), $f.Extension.ToLower())
    $ffArgs = @('-hide_banner', '-loglevel', 'error', '-y', '-i', $f.FullName)

    # 不透明的 PNG 可以走 JPEG，体积能再小一大截
    $toJpeg = $false
    if ($isPng -and $PngToJpeg) {
        $pf = & $ffprobe -hide_banner -loglevel error -select_streams v:0 -show_entries stream=pix_fmt -of csv=p=0 $f.FullName
        if ($pf -and ($pf.Trim() -notmatch 'a')) { $toJpeg = $true }
    }
    if ($toJpeg) {
        $tmp = [IO.Path]::ChangeExtension($tmp, '.jpg')
        $dst = [IO.Path]::ChangeExtension($dst, '.jpg')
    }

    if ($isPng -and -not $toJpeg) {
        if ($PngMode -eq 'lossy') {
            $ffArgs += @('-vf', 'split[a][b];[a]palettegen=max_colors=256:reserve_transparent=1:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a')
        }
        else {
            $ffArgs += @('-compression_level', '9', '-pred', 'mixed')
        }
    }
    else {
        $ffArgs += @('-map_metadata', '0', '-q:v', "$Quality", '-pix_fmt', 'yuvj420p')
    }
    $ffArgs += @('-f', 'image2', $tmp)

    & $ffmpeg @ffArgs 2>$null | Out-Null

    $produced = (Test-Path -LiteralPath $tmp) -and ((Get-Item -LiteralPath $tmp).Length -gt 0)
    if ($produced -and (Get-Item -LiteralPath $tmp).Length -lt $f.Length) {
        Move-Item -LiteralPath $tmp -Destination $dst -Force
        $note = '已压缩'
    }
    else {
        if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
        Copy-Item -LiteralPath $f.FullName -Destination $dst -Force
        $note = '压缩后更大，保留原图'
    }

    $after = (Get-Item -LiteralPath $dst).Length
    $sumBefore += $f.Length
    $sumAfter += $after

    $rows += [pscustomobject]@{
        '文件'     = $f.Name
        '原始KB'   = [math]::Round($f.Length / 1KB, 0)
        '压缩后KB' = [math]::Round($after / 1KB, 0)
        '节省'     = ('{0:P0}' -f (1 - $after / $f.Length))
        '状态'     = $note
    }
}

$rows | Format-Table -AutoSize

Write-Host ""
Write-Host ("共 {0} 张，总大小 {1:N1} MB -> {2:N1} MB，节省 {3:P1}" -f `
        $files.Count, ($sumBefore / 1MB), ($sumAfter / 1MB), (1 - $sumAfter / $sumBefore)) -ForegroundColor Green
Write-Host "输出目录：$out" -ForegroundColor Green
