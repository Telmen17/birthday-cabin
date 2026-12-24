param([switch]$NoBrowser)

$root = [IO.Path]::GetFullPath($PSScriptRoot)
if (-not $root.EndsWith([IO.Path]::DirectorySeparatorChar)) {
  $root = $root + [IO.Path]::DirectorySeparatorChar
}

$types = @{
  ".html" = "text/html; charset=utf-8"
  ".js"   = "text/javascript; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".txt"  = "text/plain; charset=utf-8"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".png"  = "image/png"
  ".gif"  = "image/gif"
  ".webp" = "image/webp"
  ".svg"  = "image/svg+xml"
  ".ttf"  = "font/ttf"
  ".otf"  = "font/otf"
  ".woff" = "font/woff"
  ".woff2"= "font/woff2"
  ".mp4"  = "video/mp4"
  ".webm" = "video/webm"
  ".mov"  = "video/quicktime"
}

function Send-Status($res, [int]$code) {
  $res.StatusCode = $code
  $bytes = [Text.Encoding]::UTF8.GetBytes("$code")
  $res.ContentType = "text/plain"
  $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
  $res.OutputStream.Close()
}

function Send-File($req, $res, $full) {
  $ext = [IO.Path]::GetExtension($full).ToLower()
  $mime = $types[$ext]
  if (-not $mime) { $mime = "application/octet-stream" }
  $res.ContentType = $mime
  $res.Headers["Accept-Ranges"] = "bytes"
  $res.Headers["Cache-Control"] = "no-cache"

  $fs = [IO.File]::Open($full, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)
  try {
    $len = $fs.Length
    $range = $req.Headers["Range"]
    $start = [int64]0
    $end = $len - 1
    if ($range -and $range.StartsWith("bytes=")) {
      $spec = $range.Substring(6).Split(",")[0]
      $bits = $spec.Split("-")
      if ($bits[0] -ne "") { $start = [int64]$bits[0] }
      if ($bits.Length -gt 1 -and $bits[1] -ne "") { $end = [int64]$bits[1] }
      if ($start -lt 0 -or $start -ge $len) {
        $res.StatusCode = 416
        $res.Headers["Content-Range"] = "bytes */$len"
        $res.OutputStream.Close()
        return
      }
      if ($end -ge $len) { $end = $len - 1 }
      $res.StatusCode = 206
      $res.Headers["Content-Range"] = "bytes $start-$end/$len"
    }
    $count = $end - $start + 1
    $res.ContentLength64 = $count
    $fs.Position = $start
    $buf = New-Object byte[] 65536
    $left = $count
    while ($left -gt 0) {
      $toRead = $buf.Length
      if ($left -lt $toRead) { $toRead = [int]$left }
      $n = $fs.Read($buf, 0, $toRead)
      if ($n -le 0) { break }
      $res.OutputStream.Write($buf, 0, $n)
      $left -= $n
    }
  } finally {
    $fs.Dispose()
    try { $res.OutputStream.Close() } catch {}
  }
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://127.0.0.1:8080/"
$listener.Prefixes.Add($prefix)
try {
  $listener.Start()
} catch {
  Write-Host "Could not open $prefix"
  Write-Host $_
  exit 1
}

Write-Host ""
Write-Host "  The cabin is lit."
Write-Host "  Open  http://127.0.0.1:8080/"
Write-Host "  Edit  js\config.js   for his name and your note."
Write-Host "  Put   video\birthday.mp4   in place when you have it."
Write-Host "  Close this window when you are done."
Write-Host ""

if (-not $NoBrowser) {
  Start-Process "http://127.0.0.1:8080/"
}

while ($listener.IsListening) {
  $ctx = $null
  try { $ctx = $listener.GetContext() } catch { break }
  if (-not $ctx) { continue }
  try {
    $req = $ctx.Request
    $res = $ctx.Response
    $rel = [Uri]::UnescapeDataString($req.Url.LocalPath)
    if ($rel -eq "/") { $rel = "/index.html" }
    $rel = $rel.TrimStart("/")
    if ($rel.Contains("..")) { Send-Status $res 400; continue }
    $full = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if (-not $full.StartsWith($root)) { Send-Status $res 403; continue }
    if (-not (Test-Path -LiteralPath $full -PathType Leaf)) { Send-Status $res 404; continue }
    Send-File $req $res $full
  } catch {
    try { $ctx.Response.Abort() } catch {}
  }
}
