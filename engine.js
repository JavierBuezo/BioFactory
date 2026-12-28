const bases='TCAG', amino='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const code={}; let i=0; for(const a of bases)for(const b of bases)for(const c of bases)code[(a+b+c).replaceAll('T','U')]=amino[i++];
const complement=s=>[...s].map(x=>({A:'T',T:'A',C:'G',G:'C'})[x]).join('');
const transcribeTemplate=s=>[...s].map(x=>({A:'U',T:'A',C:'G',G:'C'})[x]).join('');
const transcribe=s=>transcribeTemplate(complement(s));
function translate(s){let p='';for(let i=0;i+2<s.length;i+=3){const a=code[s.slice(i,i+3)];if(!a||a==='*')break;p+=a;}return p;}
const missions=[{type:'rna',target:'AUGGCU',start:''},{type:'rna',target:'CCUGAACGU',start:''},{type:'protein',target:'MAGL',start:''},{type:'protein',target:'KFPD',start:''},{type:'protein',target:'MAGL',start:'ATGGTAGGTCTG'},{type:'protein',target:'KFPD',start:'AAATTCCCAGAA'}];
function reverseDesign(peptide){return [...peptide].map(a=>Object.keys(code).filter(c=>code[c]===a).map(c=>c.replaceAll('U','T')));}
if(typeof module!=='undefined')module.exports={code,complement,transcribeTemplate,transcribe,translate,missions,reverseDesign};
