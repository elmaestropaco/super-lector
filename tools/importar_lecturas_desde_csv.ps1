param(
    [Parameter(Mandatory = $true)]
    [string]$InputCsv,

    [string]$OutputDir = "data/lecturas"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Normalize-Text([string]$value) {
    if ([string]::IsNullOrWhiteSpace($value)) { return "" }
    return $value.Trim()
}

function Normalize-OptionText([string]$value) {
    $t = Normalize-Text $value
    if ($t -eq "") { return "" }

    $chars = $t.ToCharArray()
    for ($i = 0; $i -lt $chars.Length; $i++) {
        if ([char]::IsLetter($chars[$i])) {
            $chars[$i] = [char]::ToUpper($chars[$i], [Globalization.CultureInfo]::GetCultureInfo("es-ES"))
            break
        }
    }

    $t = -join $chars
    if ($t -notmatch "[\.\!\?…]$") {
        $t += "."
    }

    return $t
}

function Slugify([string]$value) {
    $t = Normalize-Text $value
    if ($t -eq "") { return "general" }

    $normalized = $t.Normalize([Text.NormalizationForm]::FormD)
    $sb = New-Object System.Text.StringBuilder
    foreach ($ch in $normalized.ToCharArray()) {
        $cat = [Globalization.CharUnicodeInfo]::GetUnicodeCategory($ch)
        if ($cat -ne [Globalization.UnicodeCategory]::NonSpacingMark) {
            [void]$sb.Append($ch)
        }
    }

    $t = $sb.ToString().ToLowerInvariant()
    $t = $t.Replace("ñ", "n")
    $t = [regex]::Replace($t, "[^a-z0-9]+", "-")
    $t = $t.Trim('-')
    if ($t -eq "") { return "general" }
    return $t
}

function Normalize-Curso([string]$value) {
    $t = (Normalize-Text $value).ToLowerInvariant()
    switch -Regex ($t) {
        "^(pri_1_2|pri-1-2|1-2|1º-2º|1o-2o|1º\s*-\s*2º\s*primaria|1-2\s*primaria)$" { return "pri_1_2" }
        "^(pri_3_4|pri-3-4|3-4|3º-4º|3o-4o|3º\s*-\s*4º\s*primaria|3-4\s*primaria)$" { return "pri_3_4" }
        "^(pri_5_6|pri-5-6|5-6|5º-6º|5o-6o|5º\s*-\s*6º\s*primaria|5-6\s*primaria)$" { return "pri_5_6" }
        "^(eso_1_2|eso-1-2|1-2\s*eso|1º-2º\s*eso|1º\s*-\s*2º\s*eso)$" { return "eso_1_2" }
        default { return "sin_curso" }
    }
}

function Normalize-Dificultad([string]$value) {
    $t = (Normalize-Text $value).ToLowerInvariant()
    switch -Regex ($t) {
        "^(facil|fácil|easy)$" { return "facil" }
        "^(medio|media|medium)$" { return "medio" }
        "^(dificil|difícil|hard)$" { return "dificil" }
        default { return "medio" }
    }
}

function Get-RowValue($row, [string]$columnName) {
    $prop = $row.PSObject.Properties[$columnName]
    if ($null -eq $prop) { return "" }
    return [string]$prop.Value
}

function Normalize-Tematica([string]$value) {
    $t = Slugify $value
    switch ($t) {
        "fantasia" { return "fantasia" }
        "ciencias" { return "ciencias" }
        "humor" { return "humor" }
        "noticias" { return "noticias" }
        "misterio" { return "misterio" }
        "otros" { return "otros" }
        default { return "otros" }
    }
}

function Parse-Questions($row, $rowNumber) {
    $preguntas = @()

    for ($i = 1; $i -le 20; $i++) {
        $qKey = "p${i}_pregunta"
        $oKey = "p${i}_opciones"
        $cKey = "p${i}_correcta"

        $qText = Normalize-Text (Get-RowValue $row $qKey)
        if ($qText -eq "") { continue }

        $optsRaw = Normalize-Text (Get-RowValue $row $oKey)
        if ($optsRaw -eq "") {
            Write-Warning "Fila ${rowNumber}: $qKey tiene texto pero $oKey está vacío. Se omite la pregunta."
            continue
        }

        $opciones = @(
            $optsRaw -split ";|\|" |
                ForEach-Object { Normalize-OptionText $_ } |
                Where-Object { $_ -ne "" }
        )
        if ($opciones.Count -lt 2) {
            Write-Warning "Fila ${rowNumber}: $qKey necesita al menos 2 opciones. Se omite la pregunta."
            continue
        }

        $correctaRaw = Normalize-Text (Get-RowValue $row $cKey)
        if ($correctaRaw -eq "") {
            Write-Warning "Fila ${rowNumber}: $qKey sin índice correcta. Se omite la pregunta."
            continue
        }

        $correcta = [int]$correctaRaw - 1
        if ($correcta -lt 0 -or $correcta -ge $opciones.Count) {
            Write-Warning "Fila ${rowNumber}: $qKey índice correcta fuera de rango. Se omite la pregunta."
            continue
        }

        $preguntas += [pscustomobject]@{
            p = $qText
            opciones = $opciones
            correcta = $correcta
        }
    }

    return $preguntas
}

if (-not (Test-Path $InputCsv)) {
    throw "No existe el CSV de entrada: $InputCsv"
}

$rows = @(Import-Csv -Path $InputCsv -Encoding UTF8)
if ($rows.Count -eq 0) {
    throw "El CSV no tiene filas."
}

$registrosValidos = @()
$rowNumber = 1
foreach ($row in $rows) {
    $rowNumber++

    $contenido = Normalize-Text (Get-RowValue $row "contenido")
    if ($contenido -eq "") {
        Write-Warning "Fila $rowNumber sin 'contenido'. Se omite."
        continue
    }

    $curso = Normalize-Curso (Get-RowValue $row "curso")
    $tematica = Normalize-Tematica (Get-RowValue $row "tematica")
    $dificultad = Normalize-Dificultad (Get-RowValue $row "dificultad")
    $titulo = Normalize-Text (Get-RowValue $row "titulo")

    $idBase = Normalize-Text (Get-RowValue $row "id")
    if ($idBase -eq "") {
        $idBase = "L{0:D5}" -f ($registrosValidos.Count + 1)
    }

    $preguntas = Parse-Questions -row $row -rowNumber $rowNumber

    $registrosValidos += [pscustomobject]@{
        id = $idBase
        titulo = $titulo
        curso = $curso
        tematica = $tematica
        dificultad = $dificultad
        contenido = $contenido
        palabras = (($contenido -split "\s+") | Where-Object { $_ -ne "" }).Count
        preguntas = $preguntas
        source_row = $rowNumber
    }
}

if ($registrosValidos.Count -eq 0) {
    throw "No hay filas válidas con contenido."
}

if (-not (Test-Path $OutputDir)) {
    New-Item -Path $OutputDir -ItemType Directory -Force | Out-Null
}

$index = @()
$grouped = $registrosValidos | Group-Object curso, tematica, dificultad

foreach ($g in $grouped) {
    $sample = $g.Group[0]
    $curso = $sample.curso
    $tematica = $sample.tematica
    $dificultad = $sample.dificultad

    $dir = Join-Path $OutputDir (Join-Path $curso $tematica)
    New-Item -Path $dir -ItemType Directory -Force | Out-Null

    $outFile = Join-Path $dir ("{0}.json" -f $dificultad)
    $json = $g.Group | ConvertTo-Json -Depth 8
    $json | Set-Content -Path $outFile -Encoding UTF8

    $index += [pscustomobject]@{
        curso = $curso
        tematica = $tematica
        dificultad = $dificultad
        count = $g.Count
        file = ($outFile -replace "\\", "/")
    }
}

$indexPath = Join-Path $OutputDir "index.json"
$index | Sort-Object curso, tematica, dificultad | ConvertTo-Json -Depth 5 | Set-Content -Path $indexPath -Encoding UTF8

$allPath = Join-Path $OutputDir "all.json"
$allItems = @($registrosValidos)
$allJson = $allItems | ConvertTo-Json -Depth 8
if ($allItems.Count -eq 1) {
    $allJson = "[" + $allJson + "]"
}
$allJson | Set-Content -Path $allPath -Encoding UTF8

$allJsPath = Join-Path $OutputDir "all.js"
("window.bibliotecaImportada = " + $allJson + ";" ) | Set-Content -Path $allJsPath -Encoding UTF8

Write-Host "Generación completada." -ForegroundColor Green
Write-Host "Registros válidos: $($registrosValidos.Count)"
Write-Host "Index: $indexPath"
Write-Host "All:   $allPath"
Write-Host "AllJs: $allJsPath"
