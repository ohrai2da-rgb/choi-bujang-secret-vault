const button=document.querySelector('#check');
const output=document.querySelector('#results');
const checks=[['/aleph.json',200],['/data.json',404],['/api/notes',401],['/api/notices',401]];
function row(values){
  const tr=document.createElement('tr');
  for(const value of values){const td=document.createElement('td');td.textContent=String(value);tr.append(td);}
  output.append(tr);
}
button.addEventListener('click',async()=>{
  button.disabled=true;
  output.replaceChildren();
  try{
    for(const [path,expected] of checks){
      try{
        const response=await fetch(path,{cache:'no-store',credentials:'same-origin',redirect:'manual'});
        row([path,expected,response.status||'미확인',response.status===0?'응답 확인 불가':response.status===expected?'일치':'불일치',new Date().toISOString()]);
      }catch{row([path,expected,'미확인','응답 확인 실패',new Date().toISOString()]);}
    }
  }finally{button.disabled=false;}
});
