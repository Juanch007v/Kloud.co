# hardening-windows.ps1
# Reporte de seguridad para clientes de "Seguridad y Respaldo Gestionado"
# Ejecutar en PowerShell como Administrador.

param(
    [string]$BackupFolder = ""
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
if ($BackupFolder -ne "") {
    Write-ReportLine ""
    Write-ReportLine "Carpeta de respaldo: $BackupFolder"
    if (Test-Path $BackupFolder) {
        $count = (Get-ChildItem -Path $BackupFolder -Recurse -File -ErrorAction SilentlyContinue | Measure-Object).Count
        Write-ReportLine ("  Estado: OK (" + $count + " archivos)")
    } else {
        Write-ReportLine "  Estado: NO ENCONTRADA"
    }
}

Write-ReportLine ""
Write-ReportLine ("Reporte guardado en: " + $script:reportPath)
