param(
  [int]$Port = 3000
)

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DataDir = Join-Path $RootDir "data"
$PedidosFile = Join-Path $DataDir "pedidos.json"

if (-not (Test-Path $DataDir)) { New-Item -ItemType Directory -Path $DataDir | Out-Null }
if (-not (Test-Path $PedidosFile)) { Set-Content -Path $PedidosFile -Value "[]" -Encoding UTF8 }

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Start()
Write-Host "Kloud.co servidor activo en http://localhost:$Port"

function Send-JsonResponse($Response, [int]$StatusCode, $Object) {
  $Json = $Object | ConvertTo-Json -Depth 6
  $Bytes = [System.Text.Encoding]::UTF8.GetBytes($Json)
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "application/json; charset=utf-8"
  $Response.Headers.Add("Access-Control-Allow-Origin", "*")
  $Response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
  $Response.Headers.Add("Access-Control-Allow-Headers", "Content-Type")
  $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
  $Response.Close()
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Req = $Context.Request
    $Res = $Context.Response
    $UrlPath = $Req.Url.AbsolutePath

    if ($Req.HttpMethod -eq "OPTIONS") {
      Send-JsonResponse $Res 204 @{}
      continue
    }

    if ($UrlPath -eq "/api/health" -and $Req.HttpMethod -eq "GET") {
      Send-JsonResponse $Res 200 @{ ok = $true; service = "Kloud.co Backend" }
      continue
    }

    if ($UrlPath -eq "/api/pedidos" -and $Req.HttpMethod -eq "GET") {
      $Raw = Get-Content -Path $PedidosFile -Raw -Encoding UTF8
      $Pedidos = if ($Raw.Trim()) { $Raw | ConvertFrom-Json } else { @() }
      Send-JsonResponse $Res 200 @{ ok = $true; pedidos = @($Pedidos) }
      continue
    }

    if ($UrlPath -eq "/api/pedidos" -and $Req.HttpMethod -eq "POST") {
      $Reader = New-Object System.IO.StreamReader($Req.InputStream, [System.Text.Encoding]::UTF8)
      $Body = $Reader.ReadToEnd()
      try {
        $Data = $Body | ConvertFrom-Json
        $Nombre = if ($Data.nombre) { "$($Data.nombre)".Trim() } else { "" }
        $Contacto = if ($Data.contacto) { "$($Data.contacto)".Trim() } elseif ($Data.correo) { "$($Data.correo)".Trim() } else { "" }
        $Servicios = if ($Data.servicios) { @($Data.servicios) } else { @() }

        if (-not $Nombre -or -not $Contacto -or $Servicios.Count -eq 0) {
          Send-JsonResponse $Res 400 @{ ok = $false; error = "Nombre, contacto y al menos un servicio son obligatorios." }
          continue
        }

        $Id = "KLD-" + ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds().ToString("X"))
        $Pedido = [PSCustomObject]@{
          id        = $Id
          fecha     = (Get-Date).ToString("o")
          nombre    = $Nombre
          contacto  = $Contacto
          moneda    = if ($Data.moneda) { $Data.moneda } else { "COP" }
          total     = if ($Data.total) { $Data.total } else { 0 }
          servicios = $Servicios
          notas     = if ($Data.notas) { "$($Data.notas)".Trim() } else { "" }
          estado    = "pendiente"
        }

        $Raw = Get-Content -Path $PedidosFile -Raw -Encoding UTF8
        $Pedidos = if ($Raw.Trim()) { @($Raw | ConvertFrom-Json) } else { @() }
        $Pedidos += $Pedido
        $Pedidos | ConvertTo-Json -Depth 6 | Set-Content -Path $PedidosFile -Encoding UTF8

        Send-JsonResponse $Res 201 @{ ok = $true; id = $Id; pedido = $Pedido }
      } catch {
        Send-JsonResponse $Res 400 @{ ok = $false; error = "JSON invalido" }
      }
      continue
    }

    $RelPath = if ($UrlPath -eq "/") { "index.html" } else { [Uri]::UnescapeDataString($UrlPath.TrimStart('/')) }
    $FilePath = Join-Path $RootDir $RelPath
    if (Test-Path $FilePath -PathType Leaf) {
      $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
      $Res.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
      $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
      $Res.StatusCode = 200
      $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
      $Res.Close()
    } else {
      $Res.StatusCode = 404
      $Bytes = [System.Text.Encoding]::UTF8.GetBytes("Archivo no encontrado")
      $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
      $Res.Close()
    }
  }
} finally {
  $Listener.Stop()
}
