# Finds the comment-only lines of PowerShell files, for quality_checker.js.
# Input : -ListFile <path>, UTF-8 text with one file path per line.
# Output: "<index> C <line>" for every line that holds only comment tokens,
#         then "<index> OK" once that file was tokenized. A file that cannot be
#         read gets no OK line, and the caller falls back to its heuristic.
#
# Files are read as text and handed to the parser as a string; nothing in them
# is executed. The parser does act on a few statements while parsing: `using
# module` runs Get-Module -ListAvailable on the named module, `using assembly`
# resolves an assembly, and `Configuration` / `Import-DscResource` load DSC
# keywords and resources. Those keywords are renamed (same length, so lines and
# columns do not move) before parsing, so an untrusted file cannot make this
# process load anything. Compatible with Windows PowerShell 5.1.
param(
    [Parameter(Mandatory)][string]$ListFile
)

$paths = [System.IO.File]::ReadAllLines($ListFile, [System.Text.Encoding]::UTF8)

function Get-SafeText([string]$Text) {
    $Text = [regex]::Replace($Text, '(?i)\busing(?=(\s|`)+(module|assembly)\b)', 'usin_')
    $Text = [regex]::Replace($Text, '(?i)\bimport-dscresource\b', 'import-dscresourc_')
    return [regex]::Replace($Text, '(?i)\bconfiguration\b', 'configuratio_')
}

for ($index = 0; $index -lt $paths.Length; $index++) {
    try {
        $text = Get-SafeText ([System.IO.File]::ReadAllText($paths[$index]))
        $tokens = $null
        $errors = $null
        [void][System.Management.Automation.Language.Parser]::ParseInput($text, [ref]$tokens, [ref]$errors)

        $code = New-Object 'System.Collections.Generic.HashSet[int]'
        $comment = New-Object 'System.Collections.Generic.HashSet[int]'
        foreach ($token in $tokens) {
            if ($token.Kind -eq 'NewLine' -or $token.Kind -eq 'EndOfInput') { continue }
            $target = $code
            if ($token.Kind -eq 'Comment') { $target = $comment }
            for ($line = $token.Extent.StartLineNumber; $line -le $token.Extent.EndLineNumber; $line++) {
                [void]$target.Add($line)
            }
        }

        foreach ($line in $comment) {
            if (-not $code.Contains($line)) { Write-Output ("$index C $line") }
        }
        Write-Output ("$index OK")
    } catch {
        continue
    }
}
