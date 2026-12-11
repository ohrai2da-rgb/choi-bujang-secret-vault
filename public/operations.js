const button=document.querySelector('#check');
const output=document.querySelector('#results');
button.addEventListener('click',async()=>{
  button.disabled=true;
  output.textContent='확인 중';
  const lines=[];
  try{
    for(const [path,expected] of [['/aleph.json',200],['/data.json',404],['/api/notes',401],['/api/notices',401]]){
      try{
        const response=await fetch(path,{cache:'no-store',credentials:'omit',redirect:'manual'});
        lines.push(path+' | 예상 HTTP '+expected+' | 실제 HTTP '+response.status+' | '+(response.status===expected?'일치':'불일치')+' | '+new Date().toISOString());
      }catch{lines.push(path+' | 응답 확인 실패 | '+new Date().toISOString());}
    }
    output.textContent=lines.join('\n');
  }finally{button.disabled=false;}
});
