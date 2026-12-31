const $ = (id) => document.getElementById(id);
$('year').textContent = new Date().getFullYear();
$('menuToggle').addEventListener('click', () => $('nav').classList.toggle('open'));
document.querySelectorAll('#nav a').forEach(a => a.addEventListener('click', () => $('nav').classList.remove('open')));

async function sha256(file){
  if(!crypto.subtle) throw new Error('Web Crypto is unavailable. Open this site on localhost or HTTPS.');
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
$('hashBtn').addEventListener('click', async()=>{
  const file=$('hashFile').files[0]; if(!file){$('hashResult').textContent='Please choose a file first.';return;}
  $('hashResult').textContent='Calculating…';
  try{$('hashResult').textContent=`File: ${file.name}\\nSHA-256: ${await sha256(file)}`;}catch(e){$('hashResult').textContent=e.message;}
});
$('metaBtn').addEventListener('click',()=>{
  const f=$('metaFile').files[0]; if(!f){$('metaResult').textContent='Please choose a file first.';return;}
  $('metaResult').textContent=`Name: ${f.name}\\nSize: ${f.size} bytes\\nMIME type: ${f.type || 'Not provided'}\\nLast modified: ${f.lastModified ? new Date(f.lastModified).toLocaleString() : 'Not provided'}\\n\\nNote: Browser file selection does not expose full filesystem metadata.`;
});
$('integrityBtn').addEventListener('click',async()=>{
  const f=$('integrityFile').files[0], known=$('knownHash').value.trim().toLowerCase();
  if(!f||!known){$('integrityResult').textContent='Choose a file and paste a known SHA-256 hash.';return;}
  if(!/^[a-f0-9]{64}$/.test(known)){$('integrityResult').textContent='The supplied value is not a valid 64-character SHA-256 hash.';return;}
  $('integrityResult').textContent='Checking…';
  try{const actual=await sha256(f);$('integrityResult').textContent=`Calculated: ${actual}\\nExpected:   ${known}\\nResult: ${actual===known?'MATCH — hashes are identical.':'NO MATCH — hashes differ.'}`;}catch(e){$('integrityResult').textContent=e.message;}
});
$('reportBtn').addEventListener('click',()=>{
  const name=$('caseName').value.trim(), notes=$('reportNotes').value.trim();
  if(!name||!notes){$('reportResult').textContent='Enter a reference name and observations.';return;}
  const content=`JK DIGITAL FORENSICS — BASIC NOTES\\nGenerated: ${new Date().toISOString()}\\nReference: ${name}\\n\\nObservations:\\n${notes}\\n\\nDisclaimer: User-created preliminary notes; not a certified forensic report.`;
  const blob=new Blob([content],{type:'text/plain'}), url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;a.download='JKDF_notes.txt';a.click();URL.revokeObjectURL(url);
  $('reportResult').textContent='Your text report has been downloaded.';
});
