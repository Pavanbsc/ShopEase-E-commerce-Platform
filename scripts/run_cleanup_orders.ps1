# Run cleanup_orders.sql against local MySQL used by order-service
# WARNING: This will permanently delete orders with status CANCELLED or DELIVERED.
# Edit credentials below if different from application.yml before running.

$host = 'localhost'
$port = 3306
$db = 'shopease_orders'
$user = 'root'
$password = 'root@39'
$sqlFile = "$PSScriptRoot\cleanup_orders.sql"

Write-Host "This will run $sqlFile against $user@$host:$port/$db" -ForegroundColor Yellow
$confirm = Read-Host "Type DELETE to confirm and continue"
if ($confirm -ne 'DELETE') {
    Write-Host "Aborting. No changes made." -ForegroundColor Cyan
    exit 1
}

# Attempt to run using mysql client (must be in PATH)
$mysqlCmd = "mysql -h $host -P $port -u $user -p$password $db < `"$sqlFile`""
Write-Host "Running: $mysqlCmd"
Invoke-Expression $mysqlCmd

Write-Host "Done. Check outputs above for counts." -ForegroundColor Green
