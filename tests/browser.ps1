# Local Windows QA. Use only on the reviewed synthetic prototype.
$ErrorActionPreference='Stop'
$edge=Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Microsoft\Edge\Application\msedge.exe'
if(!(Test-Path -LiteralPath $edge)){throw 'Requires an existing Microsoft Edge installation.'}
$root=(Resolve-Path -LiteralPath $PSScriptRoot).Path
$tag='qa-'+[guid]::NewGuid().ToString('N')
$dir=Join-Path $root $tag
$profile=Join-Path $dir 'profile'
New-Item -ItemType Directory -Path $dir | Out-Null
try {
 node (Join-Path $root 'prepare.cjs') $tag
 if($LASTEXITCODE){throw 'Cannot prepare isolated test'}
 Add-Type -AssemblyName System.Drawing
 $gallery='arc','folio','grove','roles','role','skill','recurring','research','resources','preferences','logbook','phone','actor','registry','journal','edition','activity','calendar','usage','ranking','method','workflow','recovery','archive','paths'
 $phases=if($env:REGALIA_PARITY_ONLY -eq '1'){'parity'}elseif($env:REGALIA_CATALOG_ONLY -eq '1'){'catalog'}elseif($env:REGALIA_CLOCK_ONLY -eq '1'){'clock'}elseif($env:REGALIA_GALLERY_ONLY -eq '1'){@('command','brief','diff','proposal','approve','decision','receipt','takeover')+$gallery}elseif($env:REGALIA_FOCUSED_ONLY -eq '1'){'snapshot'}elseif($env:REGALIA_HANDOFF_ONLY -eq '1'){'command','brief','diff','proposal','approve','decision','receipt','takeover'}else{'first','create','restart','demo','chart','board','narrow','zoom','recover','snapshot','command','brief','diff','proposal','approve','decision','receipt','takeover';$gallery;'clock';'catalog'}
 foreach($phase in $phases){
   $shot=Join-Path $dir ($phase+'.png')
   $size=if($phase -eq 'phone'){'530,1536'}elseif($phase -in 'diff','receipt','approve'){'1440,1600'}elseif($phase -in 'arc','folio','grove','preferences','logbook','decision','takeover','role','roles','actor','registry','skill','recurring','journal','edition','activity','calendar','usage','ranking','method','workflow','recovery','archive','paths','resources'){'1440,1690'}elseif($phase -eq 'narrow'){'530,1400'}elseif($phase -eq 'zoom'){'724,1300'}else{'1440,1060'}
   $entry=[uri]::new((Join-Path $dir 'probe.html'))
   $arguments=@('--headless=new',('--user-data-dir="'+$profile+'"'),'--no-first-run','--disable-background-networking','--disable-sync','--disable-component-update','--no-default-browser-check','--host-resolver-rules="MAP * ~NOTFOUND"','--mute-audio','--virtual-time-budget=2000000',('--screenshot="'+$shot+'"'),('--window-size='+$size),($entry.AbsoluteUri+'#'+$phase))
   $process=Start-Process -FilePath $edge -ArgumentList $arguments -WindowStyle Hidden -Wait -PassThru
   if($process.ExitCode -ne 0 -or !(Test-Path -LiteralPath $shot)){throw "Missing result for $phase"}
   $image=[System.Drawing.Bitmap]::new($shot)
   try{$color=$image.GetPixel(0,0).ToArgb();$count=$image.GetPixel(1,0).R}finally{$image.Dispose()}
   if($env:WORKSPACE_QA_IMAGES -eq '1'){Copy-Item -LiteralPath $shot -Destination (Join-Path $root ($tag+'-'+$phase+'.png'))}
   if($color -ne [System.Drawing.Color]::FromArgb(0,112,71).ToArgb()){throw "Phase did not pass: $phase"}
   Write-Output "PASS $phase ($count checks)"
 }
}finally{
 if((Split-Path $dir -Parent) -ne $root -or (Resolve-Path -LiteralPath $dir).Path -ne $dir -or (Get-Item -LiteralPath $dir).LinkType -or $tag -notmatch '^qa-[0-9a-f]{32}$'){throw 'Temporary folder validation failed'}
 Remove-Item -LiteralPath $dir -Recurse -Force
 Write-Output ('QA folder removed = '+(!(Test-Path -LiteralPath $dir)))
}
