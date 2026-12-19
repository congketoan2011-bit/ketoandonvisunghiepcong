const $=id=>document.getElementById(id);
const fmt=n=>Number(n||0).toLocaleString('vi-VN');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r3=n=>Math.round((n+1e-9)*1000)/1000;
function calculate(x){
 const n=k=>Number(x[k]||0), base=n('base'), hs=n('hs'), p=n('vk')/100, cv=n('cv'), sum=hs+hs*p+cv;
 const vk=r3(hs*p), tn=r3(sum*n('tn')/100);
 const gross=Math.round((hs+vk+cv+tn+r3(sum*n('congvu')/100)+n('kv')+r3(sum*n('dacbiet')/100)+r3(sum*n('thuhut')/100)+n('dochai')+r3(sum*n('uudai')/100)+n('trachnhiem'))*base);
 const bhbase=Math.round((hs+vk+cv+tn)*base);
 const xh=x.xh?Math.round(bhbase*.08):0, yt=x.yt?Math.round(bhbase*.015):0, bhtn=x.bhtn?Math.round(x.xh?xh/8:bhbase*.01):0;
 const nsxh=Math.round(xh/8*17.5), nsyt=yt*2, nstn=bhtn, cn=xh+yt+bhtn, ns=nsxh+nsyt+nstn;
 return {basic:Math.round(hs*base),gross,bhbase,xh,yt,bhtn,nsxh,nsyt,nstn,cn,ns,net:gross-cn-n('tax'),taxbase:Math.round((hs+vk+cv)*base)};
}
const fields=[['staff','Mã nhân sự giả lập','text'],['name','Tên giả lập','text'],['role','Chức vụ','text'],['grade','Mã ngạch','text'],['step','Bậc','number'],['hs','Hệ số lương','number'],['vk','Vượt khung (%)','number'],['cv','HS chức vụ','number'],['tn','Thâm niên nghề (%)','number'],['congvu','Công vụ (%)','number'],['kv','HS khu vực','number'],['dacbiet','Đặc biệt (%)','number'],['thuhut','Thu hút (%)','number'],['dochai','HS độc hại','number'],['uudai','Ưu đãi (%)','number'],['trachnhiem','HS trách nhiệm','number'],['tax','Thuế khấu trừ (đồng)','number'],['account','TK giả lập','text'],['bank','Ngân hàng giả lập','text'],['source','Nguồn','select'],['xh','BHXH','check'],['yt','BHYT','check'],['bhtn','BHTN','check']];
let rows=[];try{rows=JSON.parse(localStorage.getItem('kt-payroll-v03-demo')||'[]');if(!Array.isArray(rows))rows=[]}catch{}
let editing=null, current=[];
if(typeof document!=='undefined'){
 $('unit').innerHTML=units.map(u=>'<option value="'+esc(u.id)+'">'+esc(u.id+'. '+u.name+(u.code?' – '+u.code:''))+'</option>').join('');
 $('month').innerHTML=Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('');$('month').value='12';
 $('fields').innerHTML=fields.map(([k,l,t])=>'<label>'+l+(t==='check'?'<input id="f_'+k+'" type="checkbox" checked>':t==='select'?'<select id="f_'+k+'"><option>13 tự chủ</option><option>13 CCTL</option><option>14</option><option>15</option></select>':'<input id="f_'+k+'" type="'+t+'" '+(t==='number'?'min="0" step="any" value="0"':'')+(['staff','name'].includes(k)?' required':'')+'>')+'</label>').join('');
}
function reset(){editing=null;$('form').reset();$('save').textContent='Lưu dòng lương'}
function store(){try{localStorage.setItem('kt-payroll-v03-demo',JSON.stringify(rows));$('status').textContent='Đã lưu trên trình duyệt.'}catch{$('status').textContent='Không thể lưu lâu dài; dữ liệu chỉ còn trong phiên.'}}
function selected(annual=false){return rows.filter(x=>x.unit===$('unit').value&&x.year===$('year').value&&(annual||x.month===$('month').value))}
function render(){
 const list=selected(), totals=list.reduce((a,x)=>{let c=calculate(x);for(let k of ['gross','cn','ns','net'])a[k]+=(c[k]||0);return a},{gross:0,cn:0,ns:0,net:0});
 $('stats').innerHTML=[['Số người',list.length],['Tổng lương',totals.gross],['BH cá nhân',totals.cn],['BH ngân sách',totals.ns],['Thực lĩnh',totals.net]].map(([k,v])=>'<div>'+k+'<strong>'+fmt(v)+'</strong></div>').join('');
 const type=$('report').value,u=units.find(u=>u.id===$('unit').value);$('reportTitle').textContent=$('report').selectedOptions[0].textContent;
 $('period').textContent=u.name+' | MQHNS: '+(u.code||'chưa cung cấp')+' | '+(type==='annual'?'Năm '+$('year').value:'Tháng '+$('month').value+'/'+$('year').value);
 let headers=[], data=[];
 if(type==='salary'){headers=['Mã','Họ tên','Chức vụ','Hệ số','Lương ngạch bậc','Tổng lương & PC','BH cá nhân','Thuế','Thực lĩnh','Nguồn'];data=list.map(x=>{let c=calculate(x);return [x.staff,x.name,x.role,x.hs,c.basic,c.gross,c.cn,+x.tax,c.net,x.source]})}
 if(type==='insurance'){headers=['Mã','Họ tên','Căn cứ BH','BHXH CN','BHYT CN','BHTN CN','Tổng CN','BHXH NS','BHYT NS','BHTN NS','Tổng NS'];data=list.map(x=>{let c=calculate(x);return [x.staff,x.name,c.bhbase,c.xh,c.yt,c.bhtn,c.cn,c.nsxh,c.nsyt,c.nstn,c.ns]})}
 if(type==='contrib'){headers=['Mã','Họ tên','BHXH NS','BHYT NS','BHTN NS','Tổng đóng góp'];data=list.map(x=>{let c=calculate(x);return [x.staff,x.name,c.nsxh,c.nsyt,c.nstn,c.ns]})}
 if(type==='transfer'){headers=['Họ tên','Tài khoản giả lập','Ngân hàng giả lập','Thực lĩnh'];data=list.filter(x=>calculate(x).net>0).map(x=>[x.name,x.account,x.bank,calculate(x).net])}
 if(type==='fund'){headers=['Nguồn','Tổng lương & PC','BH cá nhân','Thuế','Thực lĩnh','BH ngân sách','Tổng nhu cầu'];let m={};list.forEach(x=>{let c=calculate(x),a=m[x.source]||=[0,0,0,0,0,0];[c.gross,c.cn,+x.tax,c.net,c.ns,c.gross+c.ns].forEach((v,i)=>a[i]+=v)});data=Object.entries(m).map(([k,v])=>[k,...v])}
 if(type==='annual'){headers=['Mã','Họ tên','Lương + CV + VK','Tổng lương & PC','Thuế khấu trừ'];let m={};selected(true).forEach(x=>{let c=calculate(x),a=m[x.staff]||=[x.name,0,0,0];a[1]+=c.taxbase;a[2]+=c.gross;a[3]+=+x.tax});data=Object.entries(m).map(([k,v])=>[k,...v])}
 current=[headers,...data];const action=type==='salary';
 $('table').innerHTML='<thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+(action?'<th class="actions">Thao tác</th>':'')+'</tr></thead><tbody>'+data.map((r,i)=>'<tr>'+r.map(v=>'<td class="'+(typeof v==='number'?'num':'')+'">'+esc(typeof v==='number'?fmt(v):v)+'</td>').join('')+(action?'<td class="actions"><button class="secondary" data-edit="'+i+'">Sửa</button> <button class="danger" data-del="'+i+'">Xóa</button></td>':'')+'</tr>').join('')+(!data.length?'<tr><td colspan="'+(headers.length+(action?1:0))+'">Chưa có dữ liệu kỳ này.</td></tr>':'')+'</tbody>';
 $('table').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.edit??b.dataset.del,x=list[+k];if(!x)return;if(b.dataset.del!==undefined){if(confirm('Xóa dòng giả lập này?')){rows=rows.filter(r=>r.id!==x.id);reset();store();render()}}else{editing=x.id;$('base').value=x.base;fields.forEach(([k,l,t])=>{if(t==='check')$('f_'+k).checked=!!x[k];else $('f_'+k).value=x[k]??''});$('save').textContent='Cập nhật dòng';$('entry').scrollIntoView({behavior:'smooth'})}}
}
if(typeof document!=='undefined'){
 $('form').onsubmit=e=>{e.preventDefault();if(!Number.isFinite(+$('base').value)||+$('base').value<=0||+$('year').value<2000||+$('year').value>2100){$('status').textContent='Kiểm tra mức lương cơ sở và năm.';return}let x={id:editing||Date.now()+'-'+Math.random(),unit:$('unit').value,year:$('year').value,month:$('month').value,base:+$('base').value};fields.forEach(([k,l,t])=>x[k]=t==='check'?$('f_'+k).checked:t==='number'?Number($('f_'+k).value||0):$('f_'+k).value);rows=rows.filter(r=>r.id!==x.id);rows.push(x);store();reset();render()};
 $('sample').onclick=()=>{reset();$('f_staff').value='DEMO01';$('f_name').value='Nhân sự minh họa';$('f_hs').value='2.34';$('f_uudai').value='45';$('f_account').value='DEMO-0001';$('f_bank').value='Ngân hàng minh họa'};
 $('cancel').onclick=reset;['unit','year','month'].forEach(k=>$(k).onchange=()=>{reset();render()});$('report').onchange=render;$('print').onclick=()=>window.print();
 $('export').onclick=()=>{const csv=current.map(row=>row.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='bao-cao-luong.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 render();
}
