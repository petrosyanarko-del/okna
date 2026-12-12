// Reference entries are deliberately separate from the production engine.
const library=(()=>{
 const key='okna-material-cards-v1',dialog=$('library')
 const hardware=row=>row.kind==='Фурнитура'
 const fields=row=>[
  ['supplier','Поставщик','text'],['sku','Артикул / комплект','text'],['edition','Каталог, редакция, страница','text'],
  ...(hardware(row)?[
   ['minW','Мин. ширина по фальцу, мм'],['maxW','Макс. ширина по фальцу, мм'],
   ['minH','Мин. высота по фальцу, мм'],['maxH','Макс. высота по фальцу, мм'],
   ['maxMass','Допустимая масса, кг'],['kitPrice','Цена комплекта, ₽']
  ]:[
   ['frame','Видимая ширина рамы, мм'],['sash','Видимая ширина створки, мм'],
   ['impost','Видимая ширина импоста, мм'],['weld','Припуск на торец, мм'],
   ['meeting','Перехлёст штульпа, мм'],['deduction','Вычет по длине штульпа, мм'],
   ['steel','Вычет армирования, мм'],['glass','Вычет стеклопакета, мм'],
   ['stock','Длина хлыста, мм'],['kerf','Ширина пропила, мм'],
   ['framePrice','Рама, ₽/м'],['sashPrice','Створка, ₽/м'],['impostPrice','Импост, ₽/м'],['meetingPrice','Штульп, ₽/м']
  ]),['axis','Ось паза, мм'],['notes','Примечание','text']
 ]
 const empty=v=>v===''||v==null
 function validate(row,raw){
  const obj={}
  for(const [k,label,type] of fields(row)){
   const v=raw[k]
   if(empty(v))continue
   if(type==='text'){
    if(typeof v!=='string'||v.length>240)throw Error(label)
    if(v.trim())obj[k]=v.trim()
   }else{
    if(!['number','string'].includes(typeof v)||!String(v).trim()||!Number.isFinite(+v)||+v<0||+v>1e8)throw Error(label)
    obj[k]=+v
   }
  }
  if(obj.minW>obj.maxW||obj.minH>obj.maxH)throw Error('Минимум превышает максимум')
  if(row.axis&&obj.axis!=null&&!row.axis.split('/').includes(String(obj.axis)))throw Error('Ось паза не соответствует карточке')
  return obj
 }
 function parse(raw){
  const obj={}
  for(const row of systems)if(raw&&Object.hasOwn(raw,row.id))obj[row.id]=validate(row,raw[row.id])
  return obj
 }
 let saved={},row,dirty=false
 try{saved=parse(load(key,{}))}catch{$('libMsg').textContent='Проверьте сохранённые настройки.'}
 const form=$('libForm'),pick=$('libPick'),filter=$('libFilter'),type=$('libType'),search=$('libSearch')
 function field(container,[k,title,t='number'],value){
  const label=document.createElement('label'),input=document.createElement('input')
  label.textContent=title
  input.type=t;input.name=k;input.value=value??''
  if(t==='number'){input.min='0';input.max='100000000';input.step='any'}else input.maxLength=240
  label.append(input);container.append(label)
  return input
 }
 function check(){
  const output=$('libAnswer')
  const values=[...$('libDims').querySelectorAll('input')].map(i=>i.valueAsNumber)
  const [v,w,m]=values
  let msg='',block=false
  if(values.some(n=>!Number.isFinite(n)||n<=0))msg='Укажите положительные размеры для проверки.'
  else if(row.ranges){
   const choices=row.ranges.filter(([a,b])=>v>=a&&v<=b)
   block=choices.length===0
   msg=choices.map(([a,b,id,len])=>id+' · KA '+a+'–'+b+' мм · A '+len+' мм').join('\n')||'Нет совпадения. Проверьте KA.'
   if(choices.length>1)msg+='\nДиапазоны перекрываются. Требуется выбор по схеме комплектации.'
  }else if(row.bounds){
   const [lo,hi,b,t,kg]=row.bounds
   block=v<lo||v>hi||w<b||w>t||m>kg
   msg=block?'Вне пределов таблицы.':'В пределах таблицы. Проверьте диаграмму нагрузок и конкретные петли.'
  }else{
   const g=row.glass
   if(g.startsWith('≤')) block=v>Number(g.slice(1))
   else if(g.includes('–')){const [lo,hi]=g.split('–').map(Number);block=v<lo||v>hi}
   else block=!g.split(',').map(Number).includes(v)
   msg=block?'Значение вне опубликованных параметров.':'Нет противоречия с указанной толщиной. Проверьте артикулы штапика и уплотнения.'
  }
  output.toggleAttribute('data-block',block)
  output.textContent=msg+'\nНе является разрешением на изготовление.'
 }
 function render(){
  row=systems.find(s=>s.id===pick.value)
  $('libCard').hidden=!row
  dirty=false
  if(!row)return
  $('libName').textContent=row.name
  $('libNote').textContent=row.note||''
  $('libSource').href=row.source
  $('libMarket').hidden=!row.market
  if(row.market)$('libMarket').href=row.market
  const facts=$('libFacts')
  facts.replaceChildren()
  const b=row.bounds
  for(const [title,v] of [['Вид',row.kind],['Глубина, мм',row.depth],['Камеры',row.chambers],['Заполнение, мм',row.glass],['Ось паза, мм',row.axis],['Сегмент',row.segment],['Ширина, мм',b&&b[0]+'–'+b[1]],['Высота, мм',b&&b[2]+'–'+b[3]],['Макс. масса, кг',b?.[4]]]){
   if(!v)continue
   const item=document.createElement('div')
   item.textContent=title+' · '+v
   facts.append(item)
  }
  const dims=$('libDims')
  dims.replaceChildren()
  $('libCheck').hidden=!(row.glass||b||row.ranges)
  if(row.glass)field(dims,['thickness','Заполнение, мм (из чертежа)'],S.gt)
  if(row.ranges)field(dims,['ka','KA по схеме REZE, мм'])
  if(b)for(const p of [['width','Ширина по каталогу, мм'],['height','Высота по каталогу, мм'],['mass','Масса створки, кг']])field(dims,p)
  if(!$('libCheck').hidden)check()
  const box=$('libFields')
  box.replaceChildren()
  for(const f of fields(row))field(box,f,saved[row.id]?.[f[0]]??(f[0]==='axis'&&/^\d+$/.test(row.axis)?row.axis:''))
  $('libMsg').textContent=saved[row.id]?'Есть локальные настройки.':''
 }
 function persist(){
  if(!row||!dirty)return true
  try{
   if(!form.reportValidity())return false
   const value=validate(row,Object.fromEntries(new FormData(form)))
   const next={...saved,[row.id]:value}
   localStorage.setItem(key,JSON.stringify(next));saved=next;dirty=false
   $('libMsg').textContent='Сохранено на этом устройстве.'
   return true
  }catch(e){$('libMsg').textContent='Не сохранено. '+e.message;return false}
 }
 function list(){
  if(!persist())return
  const q=search.value.trim().toLowerCase()
  const items=systems.filter(s=>hardware(s)===(type.value==='Фурнитура')&&
   (filter.value==='Все'||filter.value==='Мои настройки'&&saved[s.id]||s.kind===filter.value||s.name.split(' ')[0]===filter.value)&&
   [s.name,s.note,s.segment,saved[s.id]?.sku,saved[s.id]?.supplier,...(s.ranges||[]).map(r=>r[2])].join(' ').toLowerCase().includes(q))
  pick.replaceChildren(...items.map(s=>new Option(s.name,s.id)))
  if(items.includes(row))pick.value=row.id
  $('libCount').textContent='Найдено позиций · '+items.length
  render()
 }
 let changes=[],fileRequest=0
 const preview=$('libPreview'),apply=$('libApply'),upload=$('libXlsx')
 const prices=['framePrice','sashPrice','impostPrice','meetingPrice','kitPrice']
 const header=['Код','Система','Рама ₽/м','Створка ₽/м','Импост ₽/м','Штульп ₽/м','Комплект ₽']
 function clearUpload(){
  changes=[];apply.hidden=true;upload.value='';preview.textContent=''
 }
 upload.onchange=async()=>{
  const file=upload.files[0]
  clearUpload()
  if(!file)return
  const request=++fileRequest
  upload.disabled=true
  try{
   if(file.size>3000000)throw Error('Размер шаблона превышает 3 МБ')
   const [head,...rows]=await readXlsx(file,true)
   if(request!==fileRequest)return
   if(!head||header.some((name,i)=>name!==head[i]))throw Error('Нужен первый лист шаблона WINDOW PRO')
   const seen=new Set(),pending=[]
   for(const cells of rows){
    if(cells.every(empty))continue
    const item=systems.find(s=>s.id===cells[0])
    if(!item||item.name!==cells[1]||seen.has(item.id))throw Error('Неизвестная или повторная строка. Проверьте коды и названия.')
    seen.add(item.id)
    prices.forEach((k,i)=>{
     if(empty(cells[i+2]))return
     const v=String(cells[i+2]).trim().replace(',','.')
     if((i===4)!==hardware(item)||!/^\d+(?:\.\d{1,2})?$/.test(v)||+v>1e8)
      throw Error('Проверьте цену и столбец для '+item.name)
     pending.push([item.id,k,+v,item.name+' · '+header[i+2]+' → '+v])
    })
   }
   if(!pending.length)throw Error('Нет заполненных цен')
   changes=pending
   preview.textContent='Цен к обновлению — '+changes.length+'\n'+changes.map(c=>c[3]).join('\n')
   apply.hidden=false
  }catch(e){preview.textContent='Импорт отменён. '+e.message}
  finally{upload.disabled=false}
 }
 apply.onclick=()=>{
  if(!changes.length||!persist())return
  const next=structuredClone(saved)
  for(const [id,k,v] of changes)(next[id]??={})[k]=v
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{preview.textContent='Не удалось сохранить цены.';return}
  saved=next
  const count=changes.length
  clearUpload()
  preview.textContent='Сохранено цен — '+count
  list()
 }
 dialog.onclose=()=>{fileRequest++;clearUpload()}
 function group(){
  if(!persist())return
  search.value=''
  const options=type.value==='Фурнитура'?[]:['Окно','Дверь','Раздвижная']
  options.push(...new Set(systems.filter(s=>hardware(s)===(type.value==='Фурнитура')).map(s=>s.name.split(' ')[0])))
  filter.replaceChildren(...['Все','Мои настройки',...options].map(t=>new Option(t,t)))
  list()
 }
 form.oninput=()=>{dirty=true;$('libMsg').textContent='Изменения сохранятся при смене карточки.'}
 form.onsubmit=e=>{e.preventDefault();dirty=true;persist()}
 pick.onchange=()=>{if(persist())render();else pick.value=row.id}
 type.onchange=group;filter.onchange=list;search.oninput=list;$('libDims').oninput=check
 $('libExport').onclick=()=>{
  if(persist())dlFile('window-pro-'+row.id+'.json',new Blob([JSON.stringify({reference:row,settings:saved[row.id]||{},production:false},null,2)],{type:'application/json'}),$('libMsg'))
 }
 $('libOpen').onclick=()=>{group();dialog.showModal()}
 $('libClose').onclick=()=>{if(persist())dialog.close()}
 dialog.oncancel=e=>{if(!persist())e.preventDefault()}
 return {
  snapshot:()=>saved,
  restore:raw=>{
   if(raw==null)return
   const next={...saved,...parse(raw)}
   localStorage.setItem(key,JSON.stringify(next));saved=next
  }
 }
})()
