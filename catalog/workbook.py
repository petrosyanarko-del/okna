"""Generate the price template from exactly the records used by the offline app."""
from pathlib import Path
import json,sys
from openpyxl import Workbook,load_workbook
from openpyxl.styles import PatternFill,Font,Alignment
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table,TableStyleInfo
data=json.loads(Path(__file__).with_name('systems.json').read_text(encoding='utf8'))
book=Workbook()
book.remove(book.active)
def sheet(title,labels,widths,rows):
 ws=book.create_sheet(title)
 ws.append(labels)
 for row in rows:ws.append(row)
 ws.freeze_panes='C2'
 ws.sheet_view.showGridLines=False
 for i,w in enumerate(widths,1):ws.column_dimensions[get_column_letter(i)].width=w
 for i,row in enumerate(ws,1):
  ws.row_dimensions[i].height=42 if i==1 else 68 if title=='Характеристики' else 36
  for c in row:
   c.alignment=Alignment(wrap_text=True,vertical='center')
   c.fill=PatternFill('solid',fgColor='102B4C' if i==1 else 'EFF6FC' if i%2==0 else 'FFFFFF')
   c.font=Font(name='Calibri',size=11,color='FFFFFF' if i==1 else '102B4C',bold=i==1)
   if str(c.value).startswith('https://'):
    c.hyperlink=c.value;c.value='Открыть источник';c.font=Font(color='0066AA',underline='single')
 ws.auto_filter.ref=ws.dimensions
 return ws
price=sheet('Цены',['Код','Система','Рама ₽/м','Створка ₽/м','Импост ₽/м','Штульп ₽/м','Комплект ₽'],[16,48,15,16,15,15,17],[[r['id'],r['name'],None,None,None,None,None] for r in data])
dv=DataValidation(type='decimal',operator='between',formula1='0',formula2='100000000',allow_blank=True,showErrorMessage=True)
dv.error='Укажите неотрицательную цену в рублях'
price.add_data_validation(dv)
for i,r in enumerate(data,2):
 for col in range(3,8):
  cell=price.cell(i,col)
  enabled=(col==7)==(r['kind']=='Фурнитура')
  cell.fill=PatternFill('solid',fgColor='D6F4E9' if enabled else 'E4E8ED')
  if enabled:dv.add(cell);cell.number_format='#,##0.00'
def facts(r):
 note=r.get('note','')
 if 'bounds' in r:
  a,b,c,d,e=r['bounds']
  note=f'Ширина {a}–{b} мм, высота {c}–{d} мм, до {e} кг. '+note
 return [r.get(k,'') for k in ['id','name','kind','depth','chambers','glass','axis','segment']]+[note,r['source']]
sheet('Характеристики',['Код','Серия','Вид','Глубина мм','Камеры','Заполнение мм','Ось мм','Сегмент по источнику','Особенности и ограничения','Источник'],[15,44,17,14,13,22,12,22,62,24],map(facts,data))
sheet('REZE CSP',['Артикул','KA от, мм','KA до, мм','A, мм','Каталог 2025, с. 45'],[19,17,17,15,28],[[code,a,b,length,r['source']] for r in data if 'ranges' in r for a,b,code,length in r['ranges']])
sheet('Инструкция',['Раздел','Порядок работы'],[28,105],[
 ['Цены','Вводите числа в зелёные ячейки первого листа. Пусто — без изменений. Ноль — явная нулевая цена. Не меняйте коды, заголовки и порядок столбцов.'],
 ['Импорт','Сохраните резервную копию. В WINDOW PRO откройте «Каталог систем» → «Загрузить цены XLSX». Проверьте перечень перед применением. Формулы не использовать.'],
 ['Назначение','Цены сохраняются в справочнике. Профили без проверенных производственных данных не задействованы в расчёте смет и раскрое.'],
 ['Геометрия','Глубина профиля не заменяет видимую ширину. Списки — значения из карточек, ≤ — только верхний предел. Диапазон не гарантирует каждую толщину.'],
 ['Источники','Проверка 12.12.2026. Сортимент и предложения, без ранжирования по продажам. Пустые характеристики требуют уточнения. Подтвердите параметры по артикулам.']])
path=Path(sys.argv[1])
book.save(path)
checked=load_workbook(path)
assert checked.worksheets[0].max_row==len(data)+1
assert all(checked.worksheets[1].cell(i,10).hyperlink.target==r['source'] for i,r in enumerate(data,2))
