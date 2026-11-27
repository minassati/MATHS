$transcriptPath = "C:\Users\Nadir\.gemini\antigravity\brain\f39b1668-d343-4b48-b839-298ad490f1a5\.system_generated\logs\transcript_full.jsonl"
$lines = Get-Content $transcriptPath

function Restore-File($filePath, $pattern) {
    foreach ($line in $lines) {
        if (-not $line) { continue }
        $json = $line | ConvertFrom-Json
        if ($json.type -eq "CODE_ACTION" -and $json.content -match $pattern) {
            $content = $json.content
            $parts = $content -split "remove the line number, colon, and leading space.\n"
            if ($parts.Length -eq 1) {
                $parts = $content -split "remove the line number, colon, and leading space.\r\n"
            }
            if ($parts.Length -gt 1) {
                $code = $parts[1]
                $cleanCode = $code -replace "(?m)^\d+: ", ""
                $cleanCode = $cleanCode -replace "(?m)\nThe above content shows the entire, complete file contents of the requested file.", ""
                $cleanCode = $cleanCode -replace "(?m)\r\nThe above content shows the entire, complete file contents of the requested file.", ""
                
                # Write to file
                Set-Content -Path $filePath -Value $cleanCode -Encoding UTF8
                Write-Host "Restored $filePath"
                return
            }
        }
    }
    Write-Host "Could not find original content for $filePath"
}

Restore-File "C:\Users\Nadir\.gemini\antigravity\scratch\elearning-physique\views\partials\public_header.ejs" "file:///C:/Users/Nadir/.gemini/antigravity/scratch/elearning-physique/views/partials/public_header.ejs"
Restore-File "C:\Users\Nadir\.gemini\antigravity\scratch\elearning-physique\views\partials\student_header.ejs" "file:///C:/Users/Nadir/.gemini/antigravity/scratch/elearning-physique/views/partials/student_header.ejs"
