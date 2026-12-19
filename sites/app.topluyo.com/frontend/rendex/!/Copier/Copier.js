function Copier(text) { 
  const t = document.createElement('textarea'); 
  t.value = text; 
  document.body.appendChild(t); 
  t.select(); 
  t.setSelectionRange(0, 99999); 
  try { 
    document.execCommand('copy'); 
    console.log('Text copied to clipboard!'); 
  } catch (e) { 
    console.error('Failed to copy text:', e); 
  } 
  document.body.removeChild(t); 
}