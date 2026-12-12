const dialog=document.querySelector('dialog')
for(const button of document.querySelectorAll('[data-plan],[data-account]')){
 button.onclick=()=>{
  dialog.querySelector('h2').textContent=button.dataset.plan||button.textContent
  dialog.showModal()
 }
}
for(const action of dialog.querySelectorAll('button,a'))action.onclick=()=>dialog.close()
let current=0
const examples=[['window','Двухсекционное окно'],['door','Входная дверь'],['block','Балконный блок']]
document.querySelector('#next').onclick=()=>{
 current=(current+1)%examples.length
 const [file,label]=examples[current]
 const drawing=document.querySelector('figure img')
 drawing.src=file+'.svg'
 drawing.alt=label
 document.querySelector('figcaption').textContent='0'+(current+1)+' / 03　 '+label
}
