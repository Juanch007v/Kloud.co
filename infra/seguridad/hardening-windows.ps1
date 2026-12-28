# hardening-windows.ps1
# Reporte de seguridad para clientes de "Seguridad y Respaldo Gestionado"
# Ejecutar en PowerShell como Administrador.

param(
    [string]$BackupFolder = "",
    [string]$Licencia = "",
    [string]$ApiUrl = "https://kloud-backend-lo8s.onrender.com"
)

function Write-ReportLine {
    param([string]$Text)
    Write-Host $Text
    if ($script:reportPath) { Add-Content -Path $script:reportPath -Value $Text }
}

$reportDir = Join-Path $env:USERPROFILE "KloudSecurityReport"
if (-not (Test-Path $reportDir)) { New-Item -ItemType Directory -Path $reportDir | Out-Null }
$script:reportPath = Join-Path $reportDir ("reporte-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".txt")

Write-ReportLine "=== REPORTE DE SEGURIDAD KLoud.co ==="
Write-ReportLine ("Fecha: " + (Get-Date))
Write-ReportLine ""

# Windows Defender
$defender = Get-MpComputerStatus
Write-ReportLine "Windows Defender:"
Write-ReportLine ("  Proteccion en tiempo real: " + $defender.RealTimeProtectionEnabled)
Write-ReportLine ("  Firmas actualizadas: " + $defender.AntivirusSignatureLastUpdated)
Write-ReportLine ("  Estado: " + $defender.AMServiceEnabled)

# Firewall
$fwProfiles = Get-NetFirewallProfile
Write-ReportLine ""
Write-ReportLine "Firewall de Windows:"
foreach ($p in $fwProfiles) {
    Write-ReportLine ("  " + $p.Name + ": " + $p.Enabled)
}

# Verificacion opcional de respaldo
$respaldoOk = $null
$respaldoArchivos = 0
if ($BackupFolder -ne "") {
    Write-ReportLine ""
    Write-ReportLine "Carpeta de respaldo: $BackupFolder"
    if (Test-Path $BackupFolder) {
        $respaldoArchivos = (Get-ChildItem -Path $BackupFolder -Recurse -File -ErrorAction SilentlyContinue | Measure-Object).Count
        $respaldoOk = $true
        Write-ReportLine ("  Estado: OK (" + $respaldoArchivos + " archivos)")
    } else {
        $respaldoOk = $false
        Write-ReportLine "  Estado: NO ENCONTRADA"
    }
}

Write-ReportLine ""
Write-ReportLine ("Reporte guardado en: " + $script:reportPath)

# Enviar telemetria al panel Kloud.co si se indico -Licencia
if ($Licencia -ne "") {
    $fwActivo = ($fwProfiles | Where-Object { $_.Enabled -eq $true }).Count -gt 0
    $osInfo = (Get-CimInstance Win32_OperatingSystem -ErrorAction SilentlyContinue).Caption
    $payload = @{
        licencia = $Licencia.Trim().ToUpper()
        equipo = $env:COMPUTERNAME
        sistemaOperativo = if ($osInfo) { $osInfo } else { "Windows" }
        defenderActivo = [bool]$defender.RealTimeProtectionEnabled
        firmasActualizadas = [string]$defender.AntivirusSignatureLastUpdated
        firewallActivo = [bool]$fwActivo
        respaldoOk = $respaldoOk
        respaldoArchivos = $respaldoArchivos
    } | ConvertTo-Json -Compress

    try {
        $endpoint = ($ApiUrl.TrimEnd('/')) + "/api/seguridad/reporte"
        $resp = Invoke-RestMethod -Uri $endpoint -Method Post -ContentType "application/json" -Body $payload -TimeoutSec 15
        if ($resp.ok) {
            Write-Host ("Telemetria enviada a Kloud.co (ID: " + $resp.dispositivo.id + ")") -ForegroundColor Green
        }
    } catch {
        Write-Warning ("No se pudo enviar el reporte a Kloud.co: " + $_.Exception.Message)
    }
}
