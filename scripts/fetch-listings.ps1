# 廠房大小陳：從昱達工商地產「公開網站」榕榕的個人頁抓全部物件
# 只讀公開頁面，不登入任何系統；每次請求間隔 1 秒，避免打擾公司網站。
# 用法（PowerShell 7）：pwsh -File scripts/fetch-listings.ps1
# 產出：data/listings.json（原始資料）、data/listings.js（網頁直接讀，電腦上雙擊網頁也能看）

param(
  [string]$Mobile = "0928477808",   # 個人頁網址裡的手機號碼
  [int]$DelayMs = 1000,             # 每次請求間隔（毫秒）
  [int]$MaxPages = 40               # 安全上限：每種最多翻幾頁
)

$ErrorActionPreference = "Stop"
$Base = "https://www.yuda89.com"
$Root = Split-Path -Parent $PSScriptRoot
$OutDir = Join-Path $Root "data"
New-Item -ItemType Directory -Force $OutDir | Out-Null

function Get-Page([string]$url) {
  Start-Sleep -Milliseconds $DelayMs
  for ($i = 1; $i -le 3; $i++) {
    try {
      $r = Invoke-WebRequest -Uri $url -UserAgent "Mozilla/5.0 (factory-chen listing sync)" -TimeoutSec 30
      return [Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray())
    } catch {
      if ($i -eq 3) { throw }
      Start-Sleep -Seconds (3 * $i)
    }
  }
}

function Clean([string]$s) {
  if ($null -eq $s) { return "" }
  $s = $s -replace '<br\s*/?>', "`n" -replace '</p>', "`n" -replace '<[^>]+>', ''
  $s = [System.Net.WebUtility]::HtmlDecode($s)
  return ($s -replace '[ \t 　]+', ' ' -replace '\s*\n\s*', "`n").Trim()
}

# 價格轉成「萬」方便篩選：5.6 億 → 56000；2822 萬 → 2822
function To-Wan([string]$num, [string]$unit) {
  $n = 0.0
  if (-not [double]::TryParse(($num -replace ',', ''), [ref]$n)) { return $null }
  if ($unit -eq '億') { return [math]::Round($n * 10000, 2) }
  if ($unit -eq '元') { return [math]::Round($n / 10000, 2) }
  return $n
}

$items = [ordered]@{}

foreach ($objType in 1, 2) {
  for ($page = 1; $page -le $MaxPages; $page++) {
    $url = "$Base/mypage.php?page=$page&m=$Mobile&obj_type=$objType"
    $html = Get-Page $url
    $blocks = $html -split '<div class="item">' | Select-Object -Skip 1
    $newOnPage = 0
    foreach ($b in $blocks) {
      # 買賣物件連到 house-detail_p.php，租賃物件連到 rent-detail_p.php
      $m = [regex]::Match($b, 'href="((?:house|rent)-detail_p\.php)\?obj_num=(\d+)')
      if (-not $m.Success) { continue }
      $page_php = $m.Groups[1].Value
      $id = $m.Groups[2].Value
      if ($items.Contains($id)) { continue }
      $newOnPage++

      $type = Clean ([regex]::Match($b, '<span class="badge[^"]*">(.*?)</span>').Groups[1].Value)
      $loc  = Clean ([regex]::Match($b, '</span>([^<]*?)</div>').Groups[1].Value)
      $title = Clean ([regex]::Match($b, '<h3 class="title">(.*?)</h3>').Groups[1].Value)
      $area = Clean ([regex]::Match($b, '<div class="area">(.*?)</div>', 'Singleline').Groups[1].Value)
      $pm = [regex]::Match($b, '<div class="price">\s*(售|租)\s*<span>([\d.,]+)</span>\s*([億萬元])', 'Singleline')
      $thumb = [regex]::Match($b, '<img src="([^"]+)"').Groups[1].Value

      $city = ""; $district = $loc
      $lm = [regex]::Match($loc, '^(.{2}[市縣])(.*)$')
      if ($lm.Success) { $city = $lm.Groups[1].Value; $district = $lm.Groups[2].Value.Trim() }

      $bld = [regex]::Match($area, '建(?:物)?\s*([\d.,]+)\s*坪').Groups[1].Value
      $land = [regex]::Match($area, '地\s*([\d.,]+)\s*坪').Groups[1].Value

      $deal = if ($pm.Success) { $pm.Groups[1].Value } elseif ($objType -eq 2) { '租' } else { '售' }
      $items[$id] = [ordered]@{
        id        = $id
        deal      = $deal                  # 售 / 租
        type      = $type
        city      = $city
        district  = $district
        title     = $title
        building  = if ($bld) { [double]($bld -replace ',', '') } else { $null }
        land      = if ($land) { [double]($land -replace ',', '') } else { $null }
        priceText = if ($pm.Success) { "$($pm.Groups[2].Value) $($pm.Groups[3].Value)" } else { "" }
        priceWan  = if ($pm.Success) { To-Wan $pm.Groups[2].Value $pm.Groups[3].Value } else { $null }
        thumb     = if ($thumb) { "$Base/$($thumb.TrimStart('./'))" } else { "" }
        source    = "$Base/$($page_php)?obj_num=$id&m=$Mobile&obj_type=$objType"
      }
    }
    Write-Host "列表 obj_type=$objType 第 $page 頁：新增 $newOnPage 件"
    if ($newOnPage -eq 0) { break }
  }
}

Write-Host "列表共 $($items.Count) 件，開始讀每一件的物件頁…"

$n = 0
foreach ($id in @($items.Keys)) {
  $n++
  $it = $items[$id]
  try {
    $d = Get-Page $it.source
    $photos = [regex]::Matches($d, '<img src="(upload/house/[^"]+)" alt="(?:Image|Thumb)') | ForEach-Object { "$Base/$($_.Groups[1].Value)" } | Select-Object -Unique
    $desc = [regex]::Match($d, '<div class="title">特色描述</div>\s*<div class="info">(.*?)</div>', 'Singleline').Groups[1].Value
    $features = (Clean $desc) -split "`n" | Where-Object { $_.Trim() } | ForEach-Object { $_.Trim() }
    $code = Clean ([regex]::Match($d, '物件編號：</span>([^<]+)').Groups[1].Value)
    $dealBadge = Clean ([regex]::Match($d, '<span class="badge">(.*?)</span>').Groups[1].Value)
    $it.photos = @($photos)
    $it.features = @($features)
    $it.code = $code
    $it.dealLabel = $dealBadge
  } catch {
    Write-Warning "物件 $id 讀取失敗：$($_.Exception.Message)"
    $it.photos = @(); $it.features = @(); $it.code = ""; $it.dealLabel = ""
  }
  if ($n % 20 -eq 0) { Write-Host "  已讀 $n / $($items.Count)" }
}

# 禁廣（公司禁止廣告）的物件一律不放上網：data/exclude.txt 每行一個物件編號（例如 UA11115479）或網址號碼
$excludeFile = Join-Path $OutDir "exclude.txt"
$exclude = @()
if (Test-Path $excludeFile) {
  $exclude = Get-Content $excludeFile -Encoding UTF8 | ForEach-Object { ($_ -split '#')[0].Trim() } | Where-Object { $_ }
}
$before = $items.Count
$list = @($items.Values | Where-Object { $exclude -notcontains $_.code -and $exclude -notcontains $_.id })
if ($before -ne $list.Count) { Write-Host "排除名單擋掉 $($before - $list.Count) 件（禁廣）" }

# 一律用台灣時間（雲端主機是世界時間）
$tw = [TimeZoneInfo]::FindSystemTimeZoneById($(if ($IsWindows) { "Taipei Standard Time" } else { "Asia/Taipei" }))
$updated = [TimeZoneInfo]::ConvertTime([DateTimeOffset]::UtcNow, $tw).ToString("yyyy-MM-dd HH:mm", [Globalization.CultureInfo]::InvariantCulture)
if ($list.Count -lt 5) { throw "只抓到 $($list.Count) 件，可能公司網站改版了，保留舊資料不覆蓋。" }

$json = ConvertTo-Json -InputObject $list -Depth 6
$enc = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText((Join-Path $OutDir "listings.json"), $json, $enc)
[IO.File]::WriteAllText((Join-Path $OutDir "listings.js"), "window.LISTINGS_UPDATED = `"$updated`";`nwindow.LISTINGS = $json;`n", $enc)

Write-Host "完成：共 $($list.Count) 件（售 $(@($list | ? { $_.deal -eq '售' }).Count)、租 $(@($list | ? { $_.deal -eq '租' }).Count)），更新時間 $updated"
