param(
  [string]$Prefix = ""
)

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$base = "http://localhost:3000/api"

function Add-Check($checks, $name, $ok, $detail = "") {
  $checks.Add([ordered]@{ name = $name; ok = [bool]$ok; detail = $detail }) | Out-Null
}

function Invoke-Api($method, $path, $headers = $null, $body = $null) {
  $params = @{
    Uri = "$base$path"
    Method = $method
    TimeoutSec = 20
  }
  if ($headers) {
    $params.Headers = $headers
  }
  if ($null -ne $body) {
    $params.ContentType = "application/json"
    $params.Body = ($body | ConvertTo-Json -Depth 8)
  }
  return Invoke-RestMethod @params
}

function As-Array($value) {
  return @($value | ForEach-Object { $_ })
}

Set-Location $root
$checks = [System.Collections.ArrayList]::new()
$stamp = if ($Prefix) { $Prefix } else { "TST-$((Get-Date).ToString('yyyyMMddHHmmss'))" }

$health = Invoke-Api "GET" "/health"
Add-Check $checks "api-health" ($health.ok -eq $true) $health.service

$session = Invoke-Api "POST" "/auth/login" $null @{ username = "admin"; password = "ChangeMe!2026" }
$headers = @{ Authorization = "Bearer $($session.accessToken)" }
Add-Check $checks "auth-admin" ($session.user.role -eq "ADMIN") $session.user.username

$warehouses = As-Array (Invoke-Api "GET" "/inventory/warehouses" $headers)
$fromWarehouse = @($warehouses | Where-Object { $_.code -eq "MRK" })[0]
if (!$fromWarehouse) {
  $fromWarehouse = $warehouses[0]
}
$toWarehouse = @($warehouses | Where-Object { $_.id -ne $fromWarehouse.id })[0]
if (!$toWarehouse) {
  $toWarehouse = Invoke-Api "POST" "/inventory/warehouses" $headers @{
    code = "$stamp-WH"
    name = "$stamp Test Depo"
    location = "Workflow test"
  }
}
Add-Check $checks "warehouse-fixture" ([bool]$fromWarehouse.id -and [bool]$toWarehouse.id) "$($fromWarehouse.code)->$($toWarehouse.code)"

$supplier = Invoke-Api "POST" "/accounts" $headers @{
  code = "$stamp-SUP"
  name = "$stamp Test Tedarikci"
  type = "SUPPLIER"
  email = "supplier-$stamp@example.test"
  balance = 0
}
$customer = Invoke-Api "POST" "/accounts" $headers @{
  code = "$stamp-CUS"
  name = "$stamp Test Musteri"
  type = "CUSTOMER"
  email = "customer-$stamp@example.test"
  balance = 0
}
Add-Check $checks "account-fixtures" ([bool]$supplier.id -and [bool]$customer.id) "$($supplier.code),$($customer.code)"

$product = Invoke-Api "POST" "/inventory/products" $headers @{
  sku = "$stamp-SKU"
  name = "$stamp Test Urun"
  category = "Workflow Test"
  unit = "adet"
  barcode = "TST$((Get-Date).Ticks)"
  qrPayload = "HUBERP:PRODUCT:$stamp-SKU"
  currentStock = 10
  minStock = 1
  unitCost = 12.5
  warehouseId = $fromWarehouse.id
}
Add-Check $checks "product-fixture" ($product.currentStock -eq 10) $product.sku

$purchaseNo = "$stamp-PO"
$purchase = Invoke-Api "POST" "/purchasing/orders" $headers @{
  orderNo = $purchaseNo
  supplierId = $supplier.id
  productId = $product.id
  warehouseId = $fromWarehouse.id
  quantity = 3
  unitPrice = 10
}
$received = Invoke-Api "PATCH" "/purchasing/orders/$($purchase.id)/receive" $headers
$productsAfterPurchase = As-Array (Invoke-Api "GET" "/inventory/products" $headers)
$productAfterPurchase = @($productsAfterPurchase | Where-Object { $_.id -eq $product.id })[0]
$balancesAfterPurchase = As-Array (Invoke-Api "GET" "/inventory/balances" $headers)
$fromBalanceAfterPurchase = @($balancesAfterPurchase | Where-Object { $_.productId -eq $product.id -and $_.warehouseId -eq $fromWarehouse.id })[0]
$qualityAfterPurchase = As-Array (Invoke-Api "GET" "/quality/inspections" $headers)
$purchaseQuality = @($qualityAfterPurchase | Where-Object { $_.productId -eq $product.id -and [decimal]$_.quantity -eq 3 })[0]
$financeAfterPurchase = As-Array (Invoke-Api "GET" "/finance/transactions" $headers)
$purchaseFinance = @($financeAfterPurchase | Where-Object { $_.reference -eq $purchaseNo -and $_.direction -eq "EXPENSE" })[0]
Add-Check $checks "purchase-received" ($received.status -eq "RECEIVED") $purchaseNo
Add-Check $checks "purchase-stock-increment" ([decimal]$productAfterPurchase.currentStock -eq 13) "stock=$($productAfterPurchase.currentStock)"
Add-Check $checks "purchase-balance-increment" ([decimal]$fromBalanceAfterPurchase.quantity -eq 13) "balance=$($fromBalanceAfterPurchase.quantity)"
Add-Check $checks "purchase-quality-created" ([bool]$purchaseQuality.id) $purchaseQuality.inspectionNo
Add-Check $checks "purchase-finance-created" ([bool]$purchaseFinance.id -and [decimal]$purchaseFinance.amount -eq 30) $purchaseFinance.code

$offerNo = "$stamp-SOF"
$offer = Invoke-Api "POST" "/sales/offers" $headers @{
  offerNo = $offerNo
  customerId = $customer.id
  productId = $product.id
  quantity = 2
  unitPrice = 25
}
$approved = Invoke-Api "PATCH" "/sales/offers/$($offer.id)/approve" $headers
$orders = As-Array (Invoke-Api "GET" "/sales/orders" $headers)
$salesOrder = @($orders | Where-Object { $_.offerId -eq $offer.id })[0]
$financeAfterSales = As-Array (Invoke-Api "GET" "/finance/transactions" $headers)
$salesFinance = @($financeAfterSales | Where-Object { $_.reference -eq $salesOrder.orderNo -and $_.direction -eq "INCOME" })[0]
Add-Check $checks "sales-offer-approved" ($approved.offer.status -eq "APPROVED") $offerNo
Add-Check $checks "sales-order-created" ([bool]$salesOrder.id) $salesOrder.orderNo
Add-Check $checks "sales-finance-created" ([bool]$salesFinance.id -and [decimal]$salesFinance.amount -eq 50) $salesFinance.code

$workOrderNo = "$stamp-WO"
$workOrder = Invoke-Api "POST" "/production/work-orders" $headers @{
  orderNo = $workOrderNo
  productId = $product.id
  quantity = 4
  plannedStart = "2026-06-10T08:00:00.000Z"
  plannedEnd = "2026-06-10T16:00:00.000Z"
  dueDate = "2026-06-11T16:00:00.000Z"
}
$started = Invoke-Api "PATCH" "/production/work-orders/$($workOrder.id)/start" $headers
$completed = Invoke-Api "PATCH" "/production/work-orders/$($workOrder.id)/complete" $headers @{ goodQuantity = 4; scrapQuantity = 1 }
$productsAfterProduction = As-Array (Invoke-Api "GET" "/inventory/products" $headers)
$productAfterProduction = @($productsAfterProduction | Where-Object { $_.id -eq $product.id })[0]
$qualityAfterProduction = As-Array (Invoke-Api "GET" "/quality/inspections" $headers)
$productionQuality = @($qualityAfterProduction | Where-Object { $_.workOrderId -eq $workOrder.id })[0]
$lotNo = "LOT-$workOrderNo"
$lotScan = Invoke-Api "POST" "/traceability/scan" $headers @{ code = $lotNo }
Add-Check $checks "production-started" ($started.status -eq "IN_PROGRESS") $workOrderNo
Add-Check $checks "production-completed" ($completed.status -eq "DONE" -and [decimal]$completed.goodQuantity -eq 4) $completed.orderNo
Add-Check $checks "production-stock-increment" ([decimal]$productAfterProduction.currentStock -eq 17) "stock=$($productAfterProduction.currentStock)"
Add-Check $checks "production-quality-created" ([bool]$productionQuality.id) $productionQuality.inspectionNo
Add-Check $checks "production-lot-traceable" ($lotScan.matchType -eq "LOT" -and $lotScan.lot.lotNo -eq $lotNo) $lotNo

$transferNo = "$stamp-TRF"
$transfer = Invoke-Api "POST" "/inventory/transfers" $headers @{
  transferNo = $transferNo
  productId = $product.id
  fromWarehouseId = $fromWarehouse.id
  toWarehouseId = $toWarehouse.id
  quantity = 2
  note = "Workflow test transfer"
}
$completedTransfer = Invoke-Api "PATCH" "/inventory/transfers/$($transfer.id)/complete" $headers
$balancesAfterTransfer = As-Array (Invoke-Api "GET" "/inventory/balances" $headers)
$fromBalanceAfterTransfer = @($balancesAfterTransfer | Where-Object { $_.productId -eq $product.id -and $_.warehouseId -eq $fromWarehouse.id })[0]
$toBalanceAfterTransfer = @($balancesAfterTransfer | Where-Object { $_.productId -eq $product.id -and $_.warehouseId -eq $toWarehouse.id })[0]
Add-Check $checks "transfer-completed" ($completedTransfer.status -eq "COMPLETED") $transferNo
Add-Check $checks "transfer-source-decrement" ([decimal]$fromBalanceAfterTransfer.quantity -eq 15) "from=$($fromBalanceAfterTransfer.quantity)"
Add-Check $checks "transfer-target-increment" ([decimal]$toBalanceAfterTransfer.quantity -eq 2) "to=$($toBalanceAfterTransfer.quantity)"

$audit = As-Array (Invoke-Api "GET" "/audit/logs" $headers)
$auditHit = @($audit | Where-Object { $_.entityId -in @($purchase.id, $offer.id, $workOrder.id, $transfer.id) })[0]
Add-Check $checks "audit-recorded" ([bool]$auditHit.id) "$($auditHit.module):$($auditHit.action)"

$failed = @($checks | Where-Object { -not $_.ok })
$result = [ordered]@{
  ok = ($failed.Count -eq 0)
  prefix = $stamp
  failed = $failed.Count
  checks = $checks
}

$result | ConvertTo-Json -Depth 6

if ($failed.Count -gt 0) {
  exit 1
}
