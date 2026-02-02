try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $docPath = Join-Path (Get-Location) "Emby 管理系统 - 综合需求规格说明书（SRS）-20250825.docx"
    $doc = $word.Documents.Open($docPath)
    $text = $doc.Content.Text
    $doc.Close()
    $word.Quit()
    $text | Out-File -FilePath "requirements_extracted.txt" -Encoding UTF8
    Write-Host "Successfully extracted text to requirements_extracted.txt"
} catch {
    Write-Host "Error: Could not extract text from Word document. Error:" $_.Exception.Message
}
