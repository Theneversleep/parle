# Reproduces the blue waveform used by Brand in components/ui.tsx.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$parleRoot = Split-Path -Parent $PSScriptRoot
$parlePngFile = Join-Path $parleRoot 'public\parle-icon.png'
$parleIcoFile = Join-Path $parleRoot 'public\parle.ico'

$parleImage = [System.Drawing.Bitmap]::new(256, 256, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$parleGraphics = [System.Drawing.Graphics]::FromImage($parleImage)
$parleBlue = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(48, 69, 240))
$parleWhite = [System.Drawing.Pen]::new([System.Drawing.Color]::White, 14)
try {
  $parleGraphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $parleGraphics.Clear([System.Drawing.Color]::Transparent)
  $parleGraphics.FillEllipse($parleBlue, 12, 12, 232, 232)
  $parleWhite.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $parleWhite.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  foreach ($parleLine in @(@(64, 108, 148), @(106, 78, 178), @(148, 64, 192), @(190, 94, 162))) {
    $parleGraphics.DrawLine($parleWhite, $parleLine[0], $parleLine[1], $parleLine[0], $parleLine[2])
  }
  $parleImage.Save($parlePngFile, [System.Drawing.Imaging.ImageFormat]::Png)
} finally {
  $parleWhite.Dispose()
  $parleBlue.Dispose()
  $parleGraphics.Dispose()
  $parleImage.Dispose()
}

$parlePng = [System.IO.File]::ReadAllBytes($parlePngFile)
$parleStream = [System.IO.MemoryStream]::new()
$parleWriter = [System.IO.BinaryWriter]::new($parleStream)
try {
  $parleWriter.Write([uint16]0)
  $parleWriter.Write([uint16]1)
  $parleWriter.Write([uint16]1)
  $parleWriter.Write([byte]0) # 256 x 256
  $parleWriter.Write([byte]0)
  $parleWriter.Write([byte]0)
  $parleWriter.Write([byte]0)
  $parleWriter.Write([uint16]1)
  $parleWriter.Write([uint16]32)
  $parleWriter.Write([uint32]$parlePng.Length)
  $parleWriter.Write([uint32]22)
  $parleWriter.Write($parlePng)
  [System.IO.File]::WriteAllBytes($parleIcoFile, $parleStream.ToArray())
} finally {
  $parleWriter.Dispose()
  $parleStream.Dispose()
}
Write-Host "Icône créée : $parleIcoFile"
