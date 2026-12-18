param(
  [int]$Port = 3000
)

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DataDir = Join-Path $RootDir "data"
$DocsDir = Join-Path $DataDir "documentos"
$InventarioFile = Join-Path $DataDir "inventario.json"

if (-not (Test-Path $DataDir)) { New-Item -ItemType Directory -Path $DataDir | Out-Null }
if (-not (Test-Path $DocsDir)) { New-Item -ItemType Directory -Path $DocsDir | Out-Null }
if (-not (Test-Path $InventarioFile)) { Set-Content -Path $InventarioFile -Value "[]" -Encoding UTF8 }

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
  ".gif"  = "image/gif"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
  ".pdf"  = "application/pdf"
  ".txt"  = "text/plain; charset=utf-8"
  ".csv"  = "text/csv; charset=utf-8"
  ".doc"  = "application/msword"
  ".docx" = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ".xls"  = "application/vnd.ms-excel"
  ".xlsx" = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Start()
Write-Host "MiInventario SENA activo en http://localhost:$Port/inventario-sena.html"

function Send-JsonResponse($Response, [int]$StatusCode, $Object) {
  $Json = $Object | ConvertTo-Json -Depth 8
  $Bytes = [System.Text.Encoding]::UTF8.GetBytes($Json)
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "application/json; charset=utf-8"
  $Response.Headers.Add("Access-Control-Allow-Origin", "*")
  $Response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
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
      Send-JsonResponse $Res 200 @{ ok = $true; service = "MiInventario SENA Backend"; storage = "json+files" }
      continue
    }

    # Subir documento (PDF, imagen, Word, Excel)
    if ($UrlPath -eq "/api/documentos" -and $Req.HttpMethod -eq "POST") {
      $Reader = New-Object System.IO.StreamReader($Req.InputStream, [System.Text.Encoding]::UTF8)
      $Body = $Reader.ReadToEnd()
      try {
        $Data = $Body | ConvertFrom-Json
        $RawName = if ($Data.filename) { "$($Data.filename)" } else { "documento.pdf" }
        $Base64 = if ($Data.contentBase64) { "$($Data.contentBase64)" } else { "" }
        if (-not $Base64) {
          Send-JsonResponse $Res 400 @{ ok = $false; error = "Contenido del archivo vacio." }
          continue
        }
        if ($Base64.Contains(",")) { $Base64 = $Base64.Split(",", 2)[1] }
        $SafeName = [System.IO.Path]::GetFileName($RawName) -replace '[^a-zA-Z0-9._-]', '_'
        $Stamp = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
        $FinalName = "${Stamp}_${SafeName}"
        $DestPath = Join-Path $DocsDir $FinalName
        $FileBytes = [System.Convert]::FromBase64String($Base64)
        [System.IO.File]::WriteAllBytes($DestPath, $FileBytes)
        Send-JsonResponse $Res 201 @{ ok = $true; filename = $FinalName; url = "/api/documentos/$FinalName" }
      } catch {
        Send-JsonResponse $Res 400 @{ ok = $false; error = "No se pudo guardar el documento: $($_.Exception.Message)" }
      }
      continue
    }

    # Servir documento guardado
    if ($UrlPath.StartsWith("/api/documentos/") -and $Req.HttpMethod -eq "GET") {
      $FileName = [Uri]::UnescapeDataString($UrlPath.Substring("/api/documentos/".Length))
      $SafeFile = [System.IO.Path]::GetFileName($FileName)
      $DocPath = Join-Path $DocsDir $SafeFile
      if (Test-Path $DocPath -PathType Leaf) {
        $Ext = [System.IO.Path]::GetExtension($DocPath).ToLower()
        $Res.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
        $Bytes = [System.IO.File]::ReadAllBytes($DocPath)
        $Res.StatusCode = 200
        $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
        $Res.Close()
      } else {
        Send-JsonResponse $Res 404 @{ ok = $false; error = "Documento no encontrado" }
      }
      continue
    }

    # Consultar inventario
    if ($UrlPath -eq "/api/inventario" -and $Req.HttpMethod -eq "GET") {
      $Raw = Get-Content -Path $InventarioFile -Raw -Encoding UTF8
      $Items = if ($Raw.Trim()) { @($Raw | ConvertFrom-Json) } else { @() }
      $Q = if ($Req.QueryString["q"]) { $Req.QueryString["q"].ToLower().Trim() } else { "" }
      $Doc = if ($Req.QueryString["documento"]) { $Req.QueryString["documento"].Trim() } else { "" }
      $Placa = if ($Req.QueryString["placa"]) { $Req.QueryString["placa"].ToLower().Trim() } else { "" }
      $Estado = if ($Req.QueryString["estado"]) { $Req.QueryString["estado"].ToLower().Trim() } else { "" }

      if ($Doc) { $Items = @($Items | Where-Object { "$($_.documento)".Trim() -eq $Doc }) }
      if ($Placa) { $Items = @($Items | Where-Object { "$($_.placa)".ToLower().Contains($Placa) }) }
      if ($Estado) { $Items = @($Items | Where-Object { "$($_.estado)".ToLower() -eq $Estado }) }
      if ($Q) {
        $Items = @($Items | Where-Object {
          "$($_.placa)".ToLower().Contains($Q) -or
          "$($_.documento)".ToLower().Contains($Q) -or
          "$($_.cuentadante)".ToLower().Contains($Q) -or
          "$($_.descripcion)".ToLower().Contains($Q) -or
          "$($_.marca)".ToLower().Contains($Q) -or
          "$($_.modelo)".ToLower().Contains($Q) -or
          "$($_.serie)".ToLower().Contains($Q) -or
          "$($_.ambiente)".ToLower().Contains($Q) -or
          "$($_.centro)".ToLower().Contains($Q) -or
          "$($_.numeroActa)".ToLower().Contains($Q)
        })
      }
      Send-JsonResponse $Res 200 @{ ok = $true; total = $Items.Count; items = @($Items) }
      continue
    }

    # Resumen inventario
    if ($UrlPath -eq "/api/inventario/resumen" -and $Req.HttpMethod -eq "GET") {
      $Raw = Get-Content -Path $InventarioFile -Raw -Encoding UTF8
      $Items = if ($Raw.Trim()) { @($Raw | ConvertFrom-Json) } else { @() }
      $Cuentadantes = @($Items | ForEach-Object { $_.documento } | Where-Object { $_ } | Select-Object -Unique)
      $ValorTotal = 0
      $PorEstado = @{}
      $PorCentro = @{}
      foreach ($Item in $Items) {
        if ($Item.valor) { $ValorTotal += [double]$Item.valor }
        $Est = if ($Item.estado) { $Item.estado } else { "Sin clasificar" }
        $PorEstado[$Est] = if ($PorEstado.ContainsKey($Est)) { $PorEstado[$Est] + 1 } else { 1 }
        $Cnt = if ($Item.centro) { $Item.centro } else { "Sin centro" }
        $PorCentro[$Cnt] = if ($PorCentro.ContainsKey($Cnt)) { $PorCentro[$Cnt] + 1 } else { 1 }
      }
      Send-JsonResponse $Res 200 @{
        ok = $true
        resumen = @{
          totalBienes = $Items.Count
          totalCuentadantes = $Cuentadantes.Count
          valorTotal = $ValorTotal
          porEstado = $PorEstado
          porCentro = $PorCentro
        }
      }
      continue
    }

    # Crear / actualizar bien
    if ($UrlPath -eq "/api/inventario" -and $Req.HttpMethod -eq "POST") {
      $Reader = New-Object System.IO.StreamReader($Req.InputStream, [System.Text.Encoding]::UTF8)
      $Body = $Reader.ReadToEnd()
      try {
        $Data = $Body | ConvertFrom-Json
        if (-not $Data.placa -or -not $Data.descripcion) {
          Send-JsonResponse $Res 400 @{ ok = $false; error = "La placa y la descripcion del bien son obligatorias." }
          continue
        }
        $Raw = Get-Content -Path $InventarioFile -Raw -Encoding UTF8
        $Lista = if ($Raw.Trim()) { [System.Collections.ArrayList]@($Raw | ConvertFrom-Json) } else { New-Object System.Collections.ArrayList }
        $PlacaNorm = "$($Data.placa)".Trim().ToUpper()
        $NewItem = [PSCustomObject]@{
          id = if ($Data.id) { "$($Data.id)" } else { "INV-" + ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds().ToString("X")) }
          placa = $PlacaNorm
          documento = if ($Data.documento) { "$($Data.documento)".Trim() } else { "" }
          cuentadante = if ($Data.cuentadante) { "$($Data.cuentadante)".Trim() } else { "" }
          cargo = if ($Data.cargo) { "$($Data.cargo)".Trim() } else { "" }
          tipoCuentadante = if ($Data.tipoCuentadante) { "$($Data.tipoCuentadante)".Trim() } else { "Cuentadante Individual" }
          descripcion = "$($Data.descripcion)".Trim()
          marca = if ($Data.marca) { "$($Data.marca)".Trim() } else { "" }
          modelo = if ($Data.modelo) { "$($Data.modelo)".Trim() } else { "" }
          serie = if ($Data.serie) { "$($Data.serie)".Trim() } else { "" }
          regional = if ($Data.regional) { "$($Data.regional)".Trim() } else { "Distrito Capital" }
          centro = if ($Data.centro) { "$($Data.centro)".Trim() } else { "" }
          sede = if ($Data.sede) { "$($Data.sede)".Trim() } else { "" }
          ambiente = if ($Data.ambiente) { "$($Data.ambiente)".Trim() } else { "" }
          estado = if ($Data.estado) { "$($Data.estado)".Trim() } else { "Bueno" }
          valor = if ($Data.valor) { [double]$Data.valor } else { 0 }
          fechaAsignacion = if ($Data.fechaAsignacion) { "$($Data.fechaAsignacion)" } else { (Get-Date).ToString("yyyy-MM-dd") }
          numeroActa = if ($Data.numeroActa) { "$($Data.numeroActa)".Trim() } else { "" }
          origen = if ($Data.origen) { "$($Data.origen)".Trim() } else { "SACB" }
          observaciones = if ($Data.observaciones) { "$($Data.observaciones)".Trim() } else { "" }
          documentoPdfUrl = if ($Data.documentoPdfUrl) { "$($Data.documentoPdfUrl)".Trim() } else { "" }
          documentoNombre = if ($Data.documentoNombre) { "$($Data.documentoNombre)".Trim() } else { "" }
        }
        $Replaced = $false
        for ($i = 0; $i -lt $Lista.Count; $i++) {
          if ($Lista[$i].placa -eq $PlacaNorm -or $Lista[$i].id -eq $NewItem.id) {
            $Lista[$i] = $NewItem
            $Replaced = $true
            break
          }
        }
        if (-not $Replaced) { $Lista.Insert(0, $NewItem) }
        ConvertTo-Json -InputObject @($Lista) -Depth 6 | Set-Content -Path $InventarioFile -Encoding UTF8
        Send-JsonResponse $Res 201 @{ ok = $true; item = $NewItem }
      } catch {
        Send-JsonResponse $Res 400 @{ ok = $false; error = "Error procesando JSON" }
      }
      continue
    }

    # Carga masiva
    if ($UrlPath -eq "/api/inventario/bulk" -and $Req.HttpMethod -eq "POST") {
      $Reader = New-Object System.IO.StreamReader($Req.InputStream, [System.Text.Encoding]::UTF8)
      $Body = $Reader.ReadToEnd()
      try {
        $Data = $Body | ConvertFrom-Json
        $Nuevos = @($Data.items)
        $Raw = Get-Content -Path $InventarioFile -Raw -Encoding UTF8
        $Lista = if ($Raw.Trim()) { [System.Collections.ArrayList]@($Raw | ConvertFrom-Json) } else { New-Object System.Collections.ArrayList }
        foreach ($N in $Nuevos) {
          $PlacaN = if ($N.placa) { "$($N.placa)".Trim().ToUpper() } else { "" }
          $Idx = -1
          for ($i = 0; $i -lt $Lista.Count; $i++) {
            if (($PlacaN -and $Lista[$i].placa -eq $PlacaN) -or ($N.id -and $Lista[$i].id -eq $N.id)) {
              $Idx = $i; break
            }
          }
          if ($Idx -ge 0) { $Lista[$Idx] = $N } else { $Lista.Insert(0, $N) }
        }
        ConvertTo-Json -InputObject @($Lista) -Depth 6 | Set-Content -Path $InventarioFile -Encoding UTF8
        Send-JsonResponse $Res 200 @{ ok = $true; count = $Lista.Count; items = @($Lista) }
      } catch {
        Send-JsonResponse $Res 400 @{ ok = $false; error = "Error en carga masiva" }
      }
      continue
    }

    # Eliminar bien
    if ($UrlPath -eq "/api/inventario" -and $Req.HttpMethod -eq "DELETE") {
      $Target = if ($Req.QueryString["placa"]) { $Req.QueryString["placa"] } else { $Req.QueryString["id"] }
      if (-not $Target) {
        Send-JsonResponse $Res 400 @{ ok = $false; error = "Parametro placa o id requerido" }
        continue
      }
      $Raw = Get-Content -Path $InventarioFile -Raw -Encoding UTF8
      $Items = if ($Raw.Trim()) { @($Raw | ConvertFrom-Json) } else { @() }
      $Filtrados = @($Items | Where-Object { $_.placa -ne $Target -and $_.id -ne $Target })
      ConvertTo-Json -InputObject @($Filtrados) -Depth 6 | Set-Content -Path $InventarioFile -Encoding UTF8
      Send-JsonResponse $Res 200 @{ ok = $true; mensaje = "Eliminado $Target" }
      continue
    }

    $RelPath = if ($UrlPath -eq "/") { "inventario-sena.html" } else { [Uri]::UnescapeDataString($UrlPath.TrimStart('/')) }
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
