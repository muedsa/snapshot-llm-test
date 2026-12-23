# A09 pixel scanner: measures the stamp bbox and dot centroid per cell from a PNG.
# Run from suite root:
#   pwsh -File tmp/<run_id>/A09/build/scan-pixels.ps1 -Image <png> -Out <tsv>
param(
  [Parameter(Mandatory = $true)][string]$Image,
  [Parameter(Mandatory = $true)][string]$Out
)
Add-Type -AssemblyName System.Drawing.Common
Add-Type -TypeDefinition @"
using System;
using System.Drawing;
public class Scan {
  public static string Run(string path, int[] xs, int[] ys, int cw, int ch) {
    var bmp = new Bitmap(path);
    var sb = new System.Text.StringBuilder();
    for (int i = 0; i < xs.Length; i++) {
      int x0 = xs[i], y0 = ys[i];
      int minX = 99999, minY = 99999, maxX = -1, maxY = -1;
      double dotX = 0, dotY = 0; int dotN = 0;
      for (int y = y0 + 62; y < y0 + ch - 6; y++) for (int x = x0 + 6; x < x0 + cw - 6; x++) {
        var c = bmp.GetPixel(x, y);
        bool stamp = (Math.Abs(c.R - 229) < 45 && Math.Abs(c.G - 75) < 45 && Math.Abs(c.B - 75) < 45)
                  || (Math.Abs(c.R - 35) < 45 && Math.Abs(c.G - 100) < 45 && Math.Abs(c.B - 219) < 45)
                  || (Math.Abs(c.R - 234) < 45 && Math.Abs(c.G - 181) < 45 && Math.Abs(c.B - 59) < 45);
        if (stamp) { if (x < minX) minX = x; if (y < minY) minY = y; if (x > maxX) maxX = x; if (y > maxY) maxY = y; }
        if (c.R < 40 && c.G < 40 && c.B < 40) { dotX += x; dotY += y; dotN++; }
      }
      sb.AppendLine(String.Format("{0}\t{1}\t{2}\t{3}\t{4}\t{5:F2}\t{6:F2}", i, minX, minY, maxX, maxY, dotN > 0 ? dotX / dotN : 0, dotN > 0 ? dotY / dotN : 0));
    }
    bmp.Dispose();
    return sb.ToString();
  }
}
"@ -ReferencedAssemblies @([System.Drawing.Bitmap].Assembly.Location, [System.Drawing.Color].Assembly.Location)
$xs = @(152, 484, 816, 1148, 152, 484, 816, 1148, 152, 484, 816, 1148)
$ys = @(193, 193, 193, 193, 475, 475, 475, 475, 757, 757, 757, 757)
[Scan]::Run((Resolve-Path $Image).Path, $xs, $ys, 300, 250) | Set-Content -Encoding utf8 $Out
Write-Output "measured $($xs.Length) cells -> $Out"
