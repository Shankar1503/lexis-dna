param(
    [int]$Port = 8080,
    [string]$Directory = $PSScriptRoot
)

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
    Write-Host "Lexis DNA / Aetheria server active at $prefix"
} catch {
    Write-Error "Failed to start HttpListener on $prefix - $_"
    exit 1
}

$mimeTypes = @{
    ".html"        = "text/html; charset=utf-8"
    ".htm"         = "text/html; charset=utf-8"
    ".css"         = "text/css; charset=utf-8"
    ".js"          = "application/javascript; charset=utf-8"
    ".json"        = "application/json; charset=utf-8"
    ".svg"         = "image/svg+xml"
    ".png"         = "image/png"
    ".jpg"         = "image/jpeg"
    ".jpeg"        = "image/jpeg"
    ".gif"         = "image/gif"
    ".ico"         = "image/x-icon"
    ".woff"        = "font/woff"
    ".woff2"       = "font/woff2"
    ".ttf"         = "font/ttf"
    ".txt"         = "text/plain; charset=utf-8"
    ".xml"         = "application/xml; charset=utf-8"
    ".webmanifest" = "application/manifest+json"
}

$dataFile = Join-Path $Directory "backend\data.json"

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $response.AddHeader("Access-Control-Allow-Origin", "*")
        $response.AddHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE")
        $response.AddHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")

        if ($request.HttpMethod -eq "OPTIONS") {
            $response.StatusCode = 200
            $response.Close()
            continue
        }

        $rawPath = $request.Url.LocalPath
        if ($rawPath -eq "/" -or [string]::IsNullOrWhiteSpace($rawPath)) {
            $rawPath = "/index.html"
        }

        # API Handlers
        if ($rawPath.StartsWith("/api/")) {
            $response.ContentType = "application/json; charset=utf-8"
            $jsonContent = "{}"
            if (Test-Path $dataFile) {
                $rawJson = Get-Content $dataFile -Raw
            } else {
                $rawJson = "{}"
            }

            if ($rawPath -eq "/api/health") {
                $respStr = '{"status":"online","server":"PowerShell-Native-Server","port":' + $Port + '}'
                $b = [System.Text.Encoding]::UTF8.GetBytes($respStr)
                $response.StatusCode = 200
                $response.OutputStream.Write($b, 0, $b.Length)
                $response.Close()
                continue
            }
            elseif ($rawPath -eq "/api/plans") {
                $b = [System.Text.Encoding]::UTF8.GetBytes($rawJson)
                $response.StatusCode = 200
                $response.OutputStream.Write($b, 0, $b.Length)
                $response.Close()
                continue
            }
            else {
                $respStr = '{"status":"ok","message":"API route acknowledged"}'
                $b = [System.Text.Encoding]::UTF8.GetBytes($respStr)
                $response.StatusCode = 200
                $response.OutputStream.Write($b, 0, $b.Length)
                $response.Close()
                continue
            }
        }

        # Static file delivery
        $relativePath = $rawPath.TrimStart("/\").Replace("/", [System.IO.Path]::DirectorySeparatorChar)
        $filePath = Join-Path $Directory $relativePath

        if (Test-Path $filePath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $ct = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
            $response.ContentType = $ct

            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentLength64 = $bytes.Length
            $response.StatusCode = 200
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: " + $rawPath)
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
        $response.Close()
    } catch {
        # Catch and continue listening
    }
}
