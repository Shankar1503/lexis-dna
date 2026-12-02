param(
    [int]$Port = 5000
)

$DataFilePath = Join-Path $PSScriptRoot "data.json"
$RootDir = Split-Path $PSScriptRoot -Parent

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "    AETHERIA NATIVE REST API & WEB SERVER" -ForegroundColor Cyan
Write-Host "    Running on Windows via .NET HttpListener" -ForegroundColor DarkCyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  -> Root Directory: $RootDir" -ForegroundColor Gray
Write-Host "  -> Data File:      $DataFilePath" -ForegroundColor Gray
Write-Host "  -> Listening on:   http://localhost:$Port/" -ForegroundColor Green
Write-Host "  -> Press Ctrl+C in this console to stop server." -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

function Load-Data {
    if (Test-Path $DataFilePath) {
        $raw = Get-Content -Path $DataFilePath -Raw -Encoding UTF8
        return ConvertFrom-Json $raw
    } else {
        return @{}
    }
}

function Save-Data($dataObj) {
    $json = ConvertTo-Json $dataObj -Depth 10
    [System.IO.File]::WriteAllText($DataFilePath, $json, [System.Text.Encoding]::UTF8)
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
} catch {
    Write-Host "Error starting listener on $prefix : $_" -ForegroundColor Red
    Write-Host "Trying fallback port 5050..." -ForegroundColor Yellow
    $Port = 5050
    $prefix = "http://localhost:$Port/"
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add($prefix)
    $listener.Start()
    Write-Host "Listener started on $prefix" -ForegroundColor Green
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".txt"  = "text/plain; charset=utf-8"
    ".xml"  = "application/xml; charset=utf-8"
    ".webmanifest" = "application/manifest+json"
}

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        # Add CORS Headers to all responses
        $response.AddHeader("Access-Control-Allow-Origin", "*")
        $response.AddHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE")
        $response.AddHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")

        $urlPath = $request.Url.AbsolutePath
        $method = $request.HttpMethod

        Write-Host "[$([DateTime]::Now.ToString('HH:mm:ss'))] $method $urlPath" -ForegroundColor DarkGray

        # Handle Preflight OPTIONS
        if ($method -eq "OPTIONS") {
            $response.StatusCode = 200
            $response.Close()
            continue
        }

        # ------------------- API ROUTES -------------------
        if ($urlPath.StartsWith("/api/")) {
            $response.ContentType = "application/json; charset=utf-8"
            $data = Load-Data

            # Route: GET /api/health
            if ($urlPath -eq "/api/health" -and $method -eq "GET") {
                $resBody = @{
                    status = "online"
                    server = "Aetheria-Native-PowerShell-API"
                    version = "3.2.0"
                    timestamp = [DateTime]::UtcNow.ToString("o")
                    port = $Port
                }
                $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $resBody))
                $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
                $response.Close()
                continue
            }

            # Route: GET /api/plans
            if ($urlPath -eq "/api/plans" -and $method -eq "GET") {
                $resBody = @{
                    success = $true
                    plans = $data.plans
                }
                $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $resBody -Depth 5))
                $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
                $response.Close()
                continue
            }

            # Route: GET /api/stats
            if ($urlPath -eq "/api/stats" -and $method -eq "GET") {
                $resBody = @{
                    success = $true
                    stats = $data.stats
                    totalTransactions = $data.transactions.Count
                    totalInquiries = $data.inquiries.Count
                    totalSubscribers = $data.subscribers.Count
                }
                $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $resBody -Depth 5))
                $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
                $response.Close()
                continue
            }

            # Route: GET /api/transactions
            if ($urlPath -eq "/api/transactions" -and $method -eq "GET") {
                $resBody = @{
                    success = $true
                    count = $data.transactions.Count
                    transactions = $data.transactions
                }
                $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $resBody -Depth 5))
                $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
                $response.Close()
                continue
            }

            # Route: POST /api/checkout (Process Payment)
            if ($urlPath -eq "/api/checkout" -and $method -eq "POST") {
                $reader = New-Object System.IO.StreamReader($request.InputStream, $request.ContentEncoding)
                $rawBody = $reader.ReadToEnd()
                $payload = ConvertFrom-Json $rawBody

                $txnId = "TXN-" + (Get-Random -Minimum 100000 -Maximum 999999).ToString()
                $authCode = "AUTH_" + ([System.Guid]::NewGuid().ToString().Substring(0,8).ToUpper())

                $newTxn = [PSCustomObject]@{
                    id = $txnId
                    customerName = if ($payload.customerName) { $payload.customerName } else { "Verified Customer" }
                    customerEmail = if ($payload.customerEmail) { $payload.customerEmail } else { "customer@aetheria.studio" }
                    plan = if ($payload.plan) { $payload.plan } else { "Professional" }
                    billingCycle = if ($payload.billingCycle) { $payload.billingCycle } else { "Monthly" }
                    amount = [double]($payload.amount)
                    currency = "USD"
                    paymentMethod = if ($payload.paymentMethod) { $payload.paymentMethod } else { "Credit Card" }
                    cardLast4 = if ($payload.cardLast4) { $payload.cardLast4 } else { $null }
                    cryptoTxHash = if ($payload.cryptoTxHash) { $payload.cryptoTxHash } else { $null }
                    status = "Completed"
                    timestamp = [DateTime]::UtcNow.ToString("o")
                    authCode = $authCode
                }

                # Update data
                $data.transactions = @($newTxn) + @($data.transactions)
                $data.stats.totalRevenueUSD += [double]($payload.amount)
                $data.stats.activeSubscribersCount += 1
                Save-Data $data

                Write-Host "  -> [PAYMENT SUCCESS] $txnId : $($newTxn.plan) `$$($newTxn.amount) via $($newTxn.paymentMethod)" -ForegroundColor Green

                $resBody = @{
                    success = $true
                    message = "Payment processed and authorized successfully."
                    transaction = $newTxn
                }
                $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $resBody -Depth 5))
                $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
                $response.Close()
                continue
            }

            # Route: POST /api/contact (Store Contact Inquiry)
            if ($urlPath -eq "/api/contact" -and $method -eq "POST") {
                $reader = New-Object System.IO.StreamReader($request.InputStream, $request.ContentEncoding)
                $rawBody = $reader.ReadToEnd()
                $payload = ConvertFrom-Json $rawBody

                $inqId = "INQ-" + (Get-Random -Minimum 1000 -Maximum 9999).ToString()
                $newInq = [PSCustomObject]@{
                    id = $inqId
                    name = $payload.name
                    email = $payload.email
                    message = $payload.message
                    timestamp = [DateTime]::UtcNow.ToString("o")
                    status = "Pending"
                }

                $data.inquiries = @($newInq) + @($data.inquiries)
                Save-Data $data

                Write-Host "  -> [NEW INQUIRY] $inqId from $($payload.name) ($($payload.email))" -ForegroundColor Cyan

                $resBody = @{
                    success = $true
                    message = "Inquiry logged successfully. Engineers dispatched."
                    inquiry = $newInq
                }
                $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $resBody -Depth 5))
                $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
                $response.Close()
                continue
            }

            # Route: POST /api/subscribe (Store Newsletter Subscriber)
            if ($urlPath -eq "/api/subscribe" -and $method -eq "POST") {
                $reader = New-Object System.IO.StreamReader($request.InputStream, $request.ContentEncoding)
                $rawBody = $reader.ReadToEnd()
                $payload = ConvertFrom-Json $rawBody

                $newSub = [PSCustomObject]@{
                    email = $payload.email
                    subscribedAt = [DateTime]::UtcNow.ToString("o")
                }

                $data.subscribers = @($newSub) + @($data.subscribers)
                Save-Data $data

                Write-Host "  -> [NEW SUBSCRIBER] $($payload.email)" -ForegroundColor Magenta

                $resBody = @{
                    success = $true
                    message = "Subscribed to engineering updates."
                    subscriber = $newSub
                }
                $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $resBody -Depth 5))
                $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
                $response.Close()
                continue
            }

            # Route: GET /api/coupons
            if ($urlPath -eq "/api/coupons" -and $method -eq "GET") {
                $resBody = @{
                    success = $true
                    coupons = $data.coupons
                }
                $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $resBody -Depth 5))
                $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
                $response.Close()
                continue
            }

            # Default API 404
            $response.StatusCode = 404
            $errBody = @{ error = "Endpoint not found" }
            $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $errBody))
            $response.OutputStream.Write($jsonBytes, 0, $jsonBytes.Length)
            $response.Close()
            continue
        }

        # ------------------- STATIC FILE SERVING -------------------
        $relPath = $urlPath.TrimStart('/')
        if ([string]::IsNullOrWhiteSpace($relPath)) {
            $relPath = "index.html"
        }

        $filePath = Join-Path $RootDir $relPath
        if (Test-Path $filePath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            if ($mimeTypes.ContainsKey($ext)) {
                $response.ContentType = $mimeTypes[$ext]
            } else {
                $response.ContentType = "application/octet-stream"
            }

            $fileBytes = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentLength64 = $fileBytes.Length
            $response.OutputStream.Write($fileBytes, 0, $fileBytes.Length)
            $response.Close()
        } else {
            $response.StatusCode = 404
            $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $response.OutputStream.Write($notFound, 0, $notFound.Length)
            $response.Close()
        }

    } catch {
        Write-Host "Request handler error: $_" -ForegroundColor DarkRed
    }
}
