"""Builds content-calendar.xlsx — Neo Capta's monthly content calendar."""
import datetime as dt
from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

NAVY, BLUE, BLUE_L, PAPER = '0A1033', '3B4CC0', 'DDE2FA', 'F4F6FD'
F = lambda **k: Font(name='Arial', **k)
thin = Side(style='thin', color='D0D5EA')
box = Border(left=thin, right=thin, top=thin, bottom=thin)
INPUT = PatternFill('solid', fgColor='FFF7CC')
HEAD = PatternFill('solid', fgColor=NAVY)
ROWS = 300

wb = Workbook()

# ---------------------------------------------------------------- lists
ls = wb.active
ls.title = 'القوائم'
lists = {
    'العملاء': ['محض', 'Neo Capta'],
    'المنصات': ['انستقرام', 'تيك توك', 'سناب شات', 'X', 'لينكدإن', 'يوتيوب', 'واتساب'],
    'النوع': ['بوست', 'ستوري', 'ريلز', 'كاروسيل', 'فيديو', 'إعلان مدفوع', 'دعوة'],
    'الحالة': ['فكرة', 'كتابة', 'تصميم', 'مراجعة العميل', 'معتمد', 'منشور'],
}
for c, (name, vals) in enumerate(lists.items(), start=1):
    h = ls.cell(row=1, column=c, value=name)
    h.font = F(bold=True, color='FFFFFF'); h.fill = HEAD; h.alignment = Alignment(horizontal='center')
    for r, v in enumerate(vals, start=2):
        cell = ls.cell(row=r, column=c, value=v); cell.font = F(); cell.fill = INPUT; cell.border = box
    for r in range(len(vals) + 2, 41):
        cell = ls.cell(row=r, column=c); cell.fill = INPUT; cell.border = box
    ls.column_dimensions[get_column_letter(c)].width = 22
ls.sheet_view.rightToLeft = True
ls['F1'] = 'أضف عملاء أو منصات جديدة في الخانات الصفراء تحت كل عمود، وتظهر تلقائيًا في القوائم المنسدلة بالتقويم.'
ls['F1'].font = F(italic=True, color='4A5175'); ls['F1'].alignment = Alignment(wrap_text=True, vertical='top')
ls.column_dimensions['F'].width = 50; ls.row_dimensions[1].height = 48

# ---------------------------------------------------------------- calendar
cal = wb.create_sheet('التقويم', 0)
cal.sheet_view.rightToLeft = True
cal['A1'] = 'تقويم المحتوى — Neo Capta'
cal['A1'].font = F(bold=True, size=18, color=NAVY)
cal['A2'] = 'الخانات الصفراء للتعبئة. اليوم يُحسب تلقائيًا من التاريخ. الصفوف 5–11 مثال حقيقي من حملة افتتاح محض: عدّلها أو امسحها.'
cal['A2'].font = F(italic=True, color='4A5175')
cal.merge_cells('A2:K2')
heads = ['التاريخ', 'اليوم', 'العميل', 'المنصة', 'النوع', 'الفكرة / العنوان', 'النص المكتوب', 'المسؤول', 'الحالة', 'رابط المنشور', 'ملاحظات']
widths = [13, 11, 14, 13, 13, 34, 44, 13, 16, 26, 26]
for c, (h, w) in enumerate(zip(heads, widths), start=1):
    cell = cal.cell(row=4, column=c, value=h)
    cell.font = F(bold=True, color='FFFFFF'); cell.fill = HEAD
    cell.alignment = Alignment(horizontal='center', vertical='center'); cell.border = box
    cal.column_dimensions[get_column_letter(c)].width = w
cal.row_dimensions[4].height = 26
cal.freeze_panes = 'A5'

examples = [
    (dt.date(2026, 11, 24), 'محض', 'واتساب', 'دعوة', 'دعوات الافتتاح الخاصة (3 تصاميم)', 'ليست محض صدفة .. بل عمل متكامل. بكل سرور ندعوكم لحضور الافتتاح', 'التصميم', 'منشور', ''),
    (dt.date(2026, 11, 28), 'محض', 'انستقرام', 'ستوري', 'باقي 3 أيام', 'باقي 3 أيام على افتتاح محض', 'الحسابات', 'معتمد', ''),
    (dt.date(2026, 11, 29), 'محض', 'انستقرام', 'ستوري', 'باقي يومين', 'باقي يومين.. والتفاصيل تكتمل', 'الحسابات', 'معتمد', ''),
    (dt.date(2026, 11, 30), 'محض', 'انستقرام', 'ستوري', 'باقي يوم.. ونلتقي', 'باقي يوم.. ونلتقي', 'الحسابات', 'معتمد', ''),
    (dt.date(2026, 12, 1), 'محض', 'انستقرام', 'ستوري', 'اليوم.. نفتح أبوابنا', 'اليوم.. نفتح أبوابنا. الساعة 6:00م · الرياض', 'الحسابات', 'معتمد', ''),
    (dt.date(2026, 12, 1), 'محض', 'انستقرام', 'ريلز', 'إعلان الافتتاح 20 ثانية', 'ليست محض صدفة.. بل عمل متكامل', 'الحسابات', 'مراجعة العميل', ''),
    (dt.date(2026, 12, 2), 'Neo Capta', 'انستقرام', 'ريلز', 'محض × Neo Capta', 'فخورين نكون شركاء محض في افتتاحها. قصتك الجاية؟ خلّها علينا.', 'Neo Capta', 'فكرة', 'بعد موافقة محض'),
]
days = 'CHOOSE(WEEKDAY({c}),"الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت")'
for r in range(5, 5 + ROWS):
    for c in range(1, 12):
        cell = cal.cell(row=r, column=c)
        cell.font = F(); cell.border = box
        cell.alignment = Alignment(vertical='top', wrap_text=c in (6, 7, 11))
        if c != 2:
            cell.fill = INPUT
    cal.cell(row=r, column=1).number_format = 'yyyy-mm-dd'
    cal.cell(row=r, column=2, value=f'=IF(A{r}="","",{days.format(c=f"A{r}")})')
for i, (d, client, plat, typ, idea, text, owner, status, note) in enumerate(examples):
    r = 5 + i
    for c, v in zip([1, 3, 4, 5, 6, 7, 8, 9, 11], [d, client, plat, typ, idea, text, owner, status, note]):
        cal.cell(row=r, column=c, value=v)

end = 4 + ROWS
for col, lst, n in [('C', 'A', 40), ('D', 'B', 40), ('E', 'C', 40), ('I', 'D', 40)]:
    dv = DataValidation(type='list', formula1=f"='القوائم'!${lst}$2:${lst}${n}", allow_blank=True)
    dv.error = 'اختر من القائمة، أو أضف القيمة في ورقة القوائم.'; dv.showErrorMessage = True
    cal.add_data_validation(dv); dv.add(f'{col}5:{col}{end}')
dvd = DataValidation(type='date', operator='greaterThan', formula1='DATE(2020,1,1)', allow_blank=True)
dvd.error = 'اكتب تاريخًا مثل 2026-12-01'; dvd.showErrorMessage = True
cal.add_data_validation(dvd); dvd.add(f'A5:A{end}')

status_colors = {'فكرة': 'ECECEC', 'كتابة': 'FFE8B8', 'تصميم': 'FFD3A8', 'مراجعة العميل': 'F8C7D4', 'معتمد': 'CDE8FF', 'منشور': 'C9EFD3'}
for s, color in status_colors.items():
    cal.conditional_formatting.add(f'I5:I{end}', FormulaRule(formula=[f'$I5="{s}"'], fill=PatternFill('solid', fgColor=color), font=F(bold=True)))
cal.conditional_formatting.add(f'A5:A{end}', FormulaRule(formula=['AND($A5<>"",$A5=TODAY())'], fill=PatternFill('solid', fgColor=BLUE_L), font=F(bold=True, color=BLUE)))
cal['I4'].comment = Comment('فكرة ← كتابة ← تصميم ← مراجعة العميل ← معتمد ← منشور', 'Neo Capta')

# ---------------------------------------------------------------- summary
sm = wb.create_sheet('الملخص', 1)
sm.sheet_view.rightToLeft = True
sm['A1'] = 'ملخص المحتوى حسب العميل والحالة'; sm['A1'].font = F(bold=True, size=16, color=NAVY)
sm['A2'] = 'يتحدّث تلقائيًا من ورقة التقويم. لا تعدّل هذي الورقة.'; sm['A2'].font = F(italic=True, color='4A5175')
statuses = lists['الحالة']
sm.cell(row=4, column=1, value='العميل')
for c, s in enumerate(statuses, start=2):
    sm.cell(row=4, column=c, value=s)
sm.cell(row=4, column=len(statuses) + 2, value='المجموع')
sm.cell(row=4, column=len(statuses) + 3, value='نسبة المنشور')
for c in range(1, len(statuses) + 4):
    cell = sm.cell(row=4, column=c); cell.font = F(bold=True, color='FFFFFF'); cell.fill = HEAD; cell.alignment = Alignment(horizontal='center'); cell.border = box
    sm.column_dimensions[get_column_letter(c)].width = 15
rng = lambda col: f"'التقويم'!${col}$5:${col}${end}"
for i in range(20):
    r = 5 + i
    sm.cell(row=r, column=1, value=f"=IF('القوائم'!A{2 + i}=\"\",\"\",'القوائم'!A{2 + i})")
    for c, s in enumerate(statuses, start=2):
        sm.cell(row=r, column=c, value=f'=IF($A{r}="","",COUNTIFS({rng("C")},$A{r},{rng("I")},"{s}"))')
    tc = len(statuses) + 2
    first, last = get_column_letter(2), get_column_letter(tc - 1)
    sm.cell(row=r, column=tc, value=f'=IF($A{r}="","",SUM({first}{r}:{last}{r}))')
    pc = sm.cell(row=r, column=tc + 1, value=f'=IF(OR($A{r}="",{get_column_letter(tc)}{r}=0),"",{get_column_letter(tc - 1)}{r}/{get_column_letter(tc)}{r})')
    pc.number_format = '0%'
    for c in range(1, tc + 2):
        sm.cell(row=r, column=c).font = F(); sm.cell(row=r, column=c).border = box
        sm.cell(row=r, column=c).alignment = Alignment(horizontal='center')

r0 = 27
sm.cell(row=r0, column=1, value='هذا الأسبوع').font = F(bold=True, size=13, color=NAVY)
sm.cell(row=r0 + 1, column=1, value='منشورات مجدولة خلال 7 أيام')
sm.cell(row=r0 + 1, column=2, value=f'=COUNTIFS({rng("A")},">="&TODAY(),{rng("A")},"<"&TODAY()+7)')
sm.cell(row=r0 + 2, column=1, value='منها بانتظار مراجعة العميل')
sm.cell(row=r0 + 2, column=2, value=f'=COUNTIFS({rng("A")},">="&TODAY(),{rng("A")},"<"&TODAY()+7,{rng("I")},"مراجعة العميل")')
sm.cell(row=r0 + 3, column=1, value='متأخرة (تاريخها فات ولم تُنشر)')
sm.cell(row=r0 + 3, column=2, value=f'=SUMPRODUCT(({rng("A")}<>"")*({rng("A")}<TODAY())*({rng("I")}<>"منشور"))')
for r in range(r0 + 1, r0 + 4):
    sm.cell(row=r, column=1).font = F(); sm.cell(row=r, column=2).font = F(bold=True, color=BLUE)
sm.column_dimensions['A'].width = 34

# ---------------------------------------------------------------- guide
g = wb.create_sheet('دليل', 0)
g.sheet_view.rightToLeft = True
g.column_dimensions['A'].width = 100
rows = [
    ('تقويم المحتوى — Neo Capta', F(bold=True, size=18, color=NAVY)),
    ('', None),
    ('كيف تستخدمه', F(bold=True, size=13, color=BLUE)),
    ('1. في ورقة «التقويم» عبّئ صفًا لكل منشور: التاريخ، العميل، المنصة، النوع، الفكرة، النص، المسؤول، والحالة.', F()),
    ('2. الخانات الصفراء هي اللي تتعبّى. «اليوم» يُحسب تلقائيًا من التاريخ.', F()),
    ('3. العميل والمنصة والنوع والحالة قوائم منسدلة. تضيف عليها من ورقة «القوائم».', F()),
    ('4. حدّث «الحالة» كل ما تقدّم المنشور: فكرة ← كتابة ← تصميم ← مراجعة العميل ← معتمد ← منشور. كل حالة لها لون.', F()),
    ('5. تاريخ اليوم يتلوّن بالأزرق، فتشوف منشورات اليوم من أول نظرة.', F()),
    ('6. ورقة «الملخص» تعدّ لك المنشورات لكل عميل حسب الحالة، وتنبهك على المتأخر واللي ينتظر العميل هذا الأسبوع.', F()),
    ('', None),
    ('نصيحة', F(bold=True, size=13, color=BLUE)),
    ('رتّب الجدول حسب التاريخ (فلتر ← من الأقدم للأحدث)، وصفّي حسب العميل لما ترسل له خطة الشهر.', F()),
    ('الصفوف الأولى في التقويم مثال من حملة محض الحقيقية. عدّلها أو امسحها.', F(italic=True, color='4A5175')),
]
for i, (t, font) in enumerate(rows, start=1):
    cell = g.cell(row=i, column=1, value=t)
    if font: cell.font = font
    cell.alignment = Alignment(wrap_text=True, vertical='top')

cal.auto_filter.ref = f'A4:K{end}'
wb.active = 0
wb.save('content-calendar.xlsx')
print('saved')
