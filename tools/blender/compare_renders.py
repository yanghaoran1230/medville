"""
MedVille Contact Sheet Generator (`compare_renders.py`)
Uses Windows System.Drawing via PowerShell (zero external pip deps) to stitch
all rendered fixed-camera PNGs into a crisp labeled 4x2 ContactSheet.png.
"""
import os
import subprocess
import sys


def build_contact_sheet(render_dir, out_png, cols=4, tw=480, th=270):
    imgs = sorted([
        os.path.join(render_dir, f)
        for f in os.listdir(render_dir)
        if f.lower().endswith(".png") and "contactsheet" not in f.lower()
    ])
    if not imgs:
        raise RuntimeError(f"No PNGs found in {render_dir}")
    rows = (len(imgs) + cols - 1) // cols
    img_list_ps = "@(" + ",".join([f"'{p}'" for p in imgs]) + ")"
    ps = f"""
Add-Type -AssemblyName System.Drawing
$imgs = {img_list_ps}
$cols = {cols}; $rows = {rows}; $tw = {tw}; $th = {th}
$bw = [int]($cols * $tw); $bh = [int]($rows * $th)
$bmp = New-Object System.Drawing.Bitmap($bw, $bh)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(255, 18, 22, 26))
$g.InterpolationMode = 'HighQualityBicubic'
$font = New-Object System.Drawing.Font("Arial", 14, [System.Drawing.FontStyle]::Bold)
$bar = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(190, 12, 16, 20))
for ($i = 0; $i -lt $imgs.Count; $i++) {{
  $c = $i % $cols; $r = [int][Math]::Floor($i / $cols)
  $src = [System.Drawing.Image]::FromFile($imgs[$i])
  $x = $c * $tw; $y = $r * $th
  $g.DrawImage($src, $x, $y, $tw, $th)
  $src.Dispose()
  $g.FillRectangle($bar, $x, $y + $th - 28, $tw, 28)
  $lbl = [System.IO.Path]::GetFileNameWithoutExtension($imgs[$i])
  $g.DrawString($lbl, $font, [System.Drawing.Brushes]::White, $x + 8, $y + $th - 24)
}}
$g.Dispose()
$outDir = [System.IO.Path]::GetDirectoryName('{out_png}')
if (-not (Test-Path $outDir)) {{ New-Item -ItemType Directory -Force -Path $outDir | Out-Null }}
$bmp.Save('{out_png}', [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
Write-Host "CONTACT_SHEET: {out_png} ($( (Get-Item '{out_png}').Length ) bytes)"
"""
    res = subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True, capture_output=True, text=True)
    print(res.stdout.strip())


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: py -3 tools/blender/compare_renders.py <render_dir> <out_png>")
        sys.exit(2)
    build_contact_sheet(sys.argv[1], sys.argv[2])
