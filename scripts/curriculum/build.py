from pathlib import Path
import re, html, json, subprocess
from xml.sax.saxutils import escape
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
root=Path(__file__).resolve().parents[2]
out=root/'docs'
# Read the same ordered daily readings that the classroom imports.
bible=json.loads((out/'bible-days.js').read_text().strip().removeprefix('export const bibleDays = ').removesuffix(';'))
assert len(bible)==180
math_plan=json.loads((out/'math-plan.js').read_text().strip().removeprefix('export const mathPlan = ').removesuffix(';'))
assert len(math_plan)==36 and all(len(week)==5 for week in math_plan)
science=json.loads((out/'science-units.js').read_text().strip().removeprefix('export const scienceUnits = ').removesuffix(';'))
assert len(science)==36 and all(len(unit['cases'])==5 for unit in science)
def handbook_data(name, export):
    text=(out/name).read_text().strip()
    return json.loads(text.removeprefix('export const '+export+' = ').removesuffix(';'))
grammar=handbook_data('grammar-year.js','grammarYear')
composition=handbook_data('composition-year.js','compositionYear')
assert len(grammar)==len(composition)==36 and all(len(u['days'])==5 for u in grammar)
history=handbook_data('history-units.js','historyUnits')
assert len(history)==36 and all(len(u['days'])==5 for u in history)
# Daily workshop titles come from the same entry points as the classroom.
workshop_script = '''
import {literature} from './literature-course.js';
import {special} from './workshop-course.js';
import seminars from './seminar-days.js';
console.log(JSON.stringify(Array.from({length:180},(_,i)=>{
 const d=i+1;return [literature(d).title,special(d).title,Object.fromEntries(Object.entries(seminars).filter(([key,days])=>days[d]).map(([key,days])=>[key,days[d][0]]))];
})));
'''
workshops=json.loads(subprocess.check_output(['node','--input-type=module','-e',workshop_script],cwd=out,text=True))
stages=['Plan','Draft','Develop','Revise','Publish']
weeks=[]
for block in (Path(__file__).parent/'weeks.txt').read_text().strip().split('# ')[1:]:
    lines=block.strip().splitlines()
    no,title=lines[0].split(' | ')
    tasks=[line.split('|') for line in lines[2:7]]
    check,faith=lines[7].split(' | ')
    q,key=check[len('Check • '):].split(' / ')
    assert len(lines)==8 and len(tasks)==5 and all(len(x)==3 for x in tasks)
    weeks.append((int(no),title,lines[1],tasks,q,key,faith))
assert [w[0] for w in weeks]==list(range(1,37))
quarters=['Learning to observe','From settlements to a republic','Journeys and a changing nation','The Space Coast flight test']
days=['Monday','Tuesday','Wednesday','Thursday','Friday']
subjects=['Arithmetic','Reader extension','Weekly inquiry project']
intro=[
('Your school year','This is an original 36-week plan for Alex’s virtual fifth grade in Lakeview, set in 1988–89. A fictional teacher and a class flight project connect the lessons. The lessons, dialogue, sample passages and calendar are a reconstruction. Count teaching days and pause for holidays whenever you like.'),
('Start with an ordinary first morning','Set a pencil and notebook on your desk. Write your name and the date. Read “A desk by the window” and tell what you heard in the room. Work 3,472 in expanded form together. Independently try 2,506. Sketch the top of your desk and label three things. Stop there for the first sitting. The sample answers are 3,000 + 400 + 70 + 2 and 2,000 + 500 + 6. Save your work without a grade.'),
('A regular school day','Allow 15 minutes for Bible or morning meeting, 50 for arithmetic, 45 for reading, 25 for grammar, 35 for composition and penmanship, 40 each for science and history, 30 for a special, and 10 for review. Add lunch, recess and transitions around those blocks. For a shorter visit, do one day in two sittings, starting with the reading and math.'),
('How to teach a day','Model one example, work a second together, then let the student try alone. Add three similar arithmetic problems and one older skill for review. In reading, open the Literature Reader for the day’s novel installment, paired texts or conference. The weekly vignette and library shelf offer additional practice. For references, read a short entry together and log its title and page.'),
('Spelling, handwriting and specials','Choose five useful or tricky words from that week’s reading. On Monday pronounce and copy them in cursive. Tuesday sort by sound or spelling. Wednesday write sentences. Thursday dictate and correct. Friday check from memory. Rotate art on Monday, PE on Tuesday, music on Wednesday, PE or health on Thursday and library on Friday. Connect art and music to the weekly subject whenever possible.'),
('An easy way to check progress','Use the weekly check independently and ask for an explanation. If the idea is shaky, use a drawing or physical model, then try a new example the next day. Use arithmetic pages 45, 90, 135 and 180 for the cumulative math checks. Save the first and revised attempts. At weeks 9, 18, 27 and 36 use the mixed check and a project conference.'),
('What to keep at your desk','Pencil, eraser, lined and squared paper, folder, ruler with inches and centimeters, protractor, clock face, atlas or outline maps and a student dictionary. Borrow an encyclopedia, age-appropriate biographies and library books. Use beans, paper clips, cups, clay, counters, cardboard, string and ordinary paper for models. A clock, drawing or supplied sample data can stand in for equipment.'),
('A shelf for longer reading','Suggested read-alouds available by 1988 include Charlotte’s Web by E. B. White for character and motive, The Hundred Dresses by Eleanor Estes for point of view, and The Phantom Tollbooth by Norton Juster for wordplay. Read a chapter at a time over several weeks. Ask for a prediction, a line that supports it, and a revision after the next chapter.'),
('Faith and special subjects','Each morning has a Bible passage in a fifth-grade paraphrase, a discussion question and a notebook assignment. Open the King James wording to compare verses. Read for about five minutes, discuss for five, then write for five. The classroom includes the passage and an example response. In art, practice line, shading, proportion and captions through the maps and sketches. In music, clap a steady beat, echo four-beat rhythms and sing or listen for changes in tempo. In PE, rotate throwing and catching, footwork and cooperative relay games. In health, discuss sleep, handwashing, fair play and balanced meals.'),
]
checks=[
('Week 9 • The flight log',[
('1. Find 403 − 178. Check by addition.','225. Adding 178 gives 403.'),
('2. Multiply 326 × 14 using partial products.','3,260 + 1,304 = 4,564.'),
('3. A printer shares 12,624 labels among 24 teams. How many labels per team?','526 labels per team; 526 × 24 = 12,624.'),
('4. In “One flight, three trials,” why does Jamie go back to the line?','He started farther forward, so the launches could not be compared fairly. Credit the clue about his toes.'),
('5. Show the trial area from above and name one condition to hold constant.','Look for a key or labels, the launch line and one fixed condition such as release height.')]),
('Week 18 • The museum',[
('1. Add 2/3 + 1/4 and show equivalent fractions.','8/12 + 3/12 = 11/12.'),
('2. Find 2 1/2 − 3/4.','1 3/4.'),
('3. A 2 1/2-yard strip is 1 1/3 times the length of another design’s 1 7/8-yard strip. Verify by multiplying.','(4/3) × (15/8) = 60/24 = 2 1/2 yards.'),
('4. Why did Leah add the announcement to the model press?','It shows visitors what the press produced. Accept an equivalent explanation grounded in the passage.'),
('5. Name the branch that makes federal laws. Explain how a model or primary source helped you understand something this quarter.','Congress, the legislative branch. The explanation should identify a specific item and what it showed.')]),
('Week 27 • The map tour',[
('1. Change 2.35 m to centimeters.','235 cm.'),
('2. A trip starts at 9:35 a.m. and ends at 12:10 p.m. Find its duration.','2 hr 35 min.'),
('3. A 7-by-5 garden loses a 2-by-3 corner. Find the remaining area.','35 − 6 = 29 square units.'),
('4. What made Ruth realize the fork needed a label?','Three visitors stopped at the same unmarked fork.'),
('5. Show two stops on your exhibit map and explain how geography affected the journey.','Look for a clear scale or key, named stops and a plausible effect tied to an actual map feature.')]),
('Week 36 • The last briefing',[
('1. Find 3/4 of 32 and express 3/4 as a percent.','24 and 75%.'),
('2. A 5-by-4-by-3 box holds unit cubes. Find its volume.','60 cubic units.'),
('3. Find the mean, median, mode and range of flights of 4, 7 and 7 meters.','Mean 6 m, median 7 m, mode 7 m, range 3 m.'),
('4. Which week 35 result would support a claim about distance? What extra measure would you need for a narrow strip?','Use a recorded distance or mean. Measure sideways drift or landing position relative to the strip.'),
('5. Choose two events on your timeline. Explain which came first, and use a specific detail to tell why one mattered.','Check chronology against the reference used. Credit a correct sequence and a specific, supported explanation.')])]
project=[
('Quarter 1 • Paper-glider flight log','Use two paper gliders or two clip positions, a line on the floor, a tape or ruler, and a pencil. Collect three distances per design. Turn in a labeled diagram, a table with units and a paragraph comparing the trials. Point to a number when you explain your conclusion.'),
('Quarter 2 • Founding-era museum','Choose a document, trade tool or other object from a unit. Make a drawing or small model, name its user and approximate time, and write a museum label with two verifiable details. List the reference you used. Give a two-minute tour.'),
('Quarter 3 • Traveling map exhibit','Show a documented nineteenth-century journey, a scale, a key and three stops. Use an atlas and one written source. Add three captions and explain how terrain affected travel and how it affected people living along the route. Ask a visitor to follow the map before revising.'),
('Quarter 4 • Young pilot’s briefing','Test one paper-glider change through six flights. Compare the mean distance and range of both sets. Give a two-minute briefing with one graph, a diagram, a conclusion, an uncertainty and a proposed next test. A useful report can show that the first prediction was wrong.'),
('Indoor practice data','If you cannot fly the planes, use these fictional trial distances. Design A flew 4, 5 and 6 meters. Design B flew 3, 4 and 8 meters. Both means are 5 m. The ranges are 2 m and 5 m. A was more consistent in distance. These numbers do not measure sideways drift. Label any report using them “practice data.”'),
('Conference rubric • 8 possible points','Score four areas from 0 to 2 each: accurate subject knowledge, correct numbers or evidence, clear communication, and a meaningful revision. Give 2 for independent and accurate, 1 for partial or prompted, and 0 for missing or inaccurate. Record one thing done well and one specific next attempt. The short quarter checks can be scored separately, one point per item.'),
]
sources=[('NASA • Discovery, STS-26','Discovery launched from Kennedy Space Center on September 29, 1988. Its crew deployed a tracking and communications satellite. Use these details to check the week 5 news brief.','https://www.nasa.gov/mission/sts-26/'),('National Archives • Bill of Rights','Congress proposed amendments in 1789. Ten were ratified on December 15, 1791. These records support weeks 16–18.','https://www.archives.gov/legislative/features/bor')]
H=html.escape
def copy(items):
    return ''.join('<h3>'+H(a)+'</h3><p>'+H(b)+'</p>' for a,b in items)
parts=['''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fifth-grade lesson book · Maple Grove</title><link rel="stylesheet" href="theme.css"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><style>
*{box-sizing:border-box}body{margin:0;background:#faf7ee;color:#272f2b;font:17px/1.55 var(--mg-body)}main,.bookband div{max-width:790px;margin:auto;padding:24px}.bookband{background:#244438;color:#fffaf0}.bookband a{color:inherit}h1,h2,h3,summary strong{font-family:var(--mg-display)}h1{font-size:clamp(2rem,6vw,3.7rem);line-height:1.05;margin:.35em 0}h2{margin:1.7em 0 .45em;color:#234b3d}h3{margin:1.2em 0 .3em}p{margin:.45em 0 1em}a{color:#215749}nav{margin:1.4em 0;display:flex;flex-wrap:wrap;gap:.55em 1.15em}summary{cursor:pointer;padding:.75em .2em;font-size:1.05rem}summary strong{font-size:1.14em}details{border-bottom:1px solid #c9c9b7}blockquote{border-left:3px solid #b69352;margin:1em 0;padding:.35em 1em;background:#f0ede1;font:1.12em/1.55 var(--mg-display)}dl{margin:.3em 0 1.4em}dt{font-weight:650;font-size:.89em;color:#345446}dd{margin:0 0 .35em}summary:focus-visible,a:focus-visible{outline:3px solid #a66424}footer{margin:2em 0} summary h2.guide{display:inline;font:inherit;font-family:var(--mg-display);font-weight:700;font-size:1.14em;color:inherit;margin:0}@media (pointer:coarse){li>a,dd>a,nav a,p>a:only-child{display:inline-block;padding-block:.32em}li{margin-block:.15em}} .quarter{scroll-margin-top:16px} .answer{margin:0 0 1em 1em} .answer summary{font-size:.88em}</style></head><body data-area="grownups"><section class="bookband" aria-label="Book"><div><a href="index.html">Return to class</a><h1>Fifth-grade lesson book</h1><p>Maple Grove School · Lakeview · 1988–89</p></div></section><main><p>36 weeks, 180 teaching days. Open any week for its reading passage, daily assignments and Friday check.</p><p><a href="index.html?books=1">Open the daily textbook lessons</a></p><a href="Fifth-Grade-Year-Plan.pdf">Download the printable lesson book (PDF)</a><p><a href="math-book.html#index">Fifth-grade arithmetic book and skills index</a></p><p><a href="science-book.html#index">Fifth-grade science fieldbook and skills index</a></p><p><a href="english-book.html#index">Fifth-grade English handbook and skills index</a></p><p><a href="history-book.html#index">Fifth-grade history book, atlas and standards index</a></p><p><a href="workshop-book.html?subject=reading#index">Literature reader and chapter guide</a> · <a href="workshop-book.html?subject=special#index">Studio, Spanish and computer lab</a></p><p><a href="practice.html">Practice</a> · <a href="reading.html">Reading</a> · <a href="benchmark.html">Year-end benchmark</a> · <a href="parent.html">Grown-ups</a></p><nav aria-label="Lesson book sections">''']
parts += [''.join(f'<a href="#quarter{i}">Quarter {i}</a>' for i in range(1,5)),'<a href="#checks">Quarter checks</a><a href="#projects">Projects</a></nav><details><summary><h2 class="guide">Teaching guide and first morning</h2></summary>'+copy(intro)+'</details>']
for n,title,story,tasks,q,key,faith in weeks:
    if (n-1)%9==0:
        ix=(n-1)//9
        parts.append(f'<h2 class="quarter" id="quarter{ix+1}">Quarter {ix+1} · {quarters[ix]}</h2>')
    parts.append(f'<details id="week{n}"><summary>Week {n} · <strong>{H(title)}</strong></summary><blockquote>{H(story)}</blockquote>')
    for j,t in enumerate(tasks):
        day=(n-1)*5+j+1
        lesson=bible[day-1]
        bible_entry=f'<dt>Bible and reflection</dt><dd><a href="index.html?lesson=opening&amp;day={day}">{H(lesson["title"])}</a> · {H(lesson["reference"])}<br>{H(lesson["question"])}</dd>'
        math_title=math_plan[n-1][j][0]
        math_entry=f'<dt>Arithmetic</dt><dd><a href="math-book.html?day={day}">{H(math_title)} · p. {day}</a> · <a href="index.html?lesson=math&amp;day={day}">Open notebook</a></dd>'
        science_title=H(science[n-1]['cases'][j]['title'])
        science_entry=f'<dt>Science</dt><dd><a href="science-book.html?day={day}">{science_title} · p. {day}</a> · <a href="index.html?lesson=science&amp;day={day}">Open notebook</a></dd>'
        history_title=H(history[n-1]['days'][j]['title'])
        history_entry=f'<dt>History &amp; geography</dt><dd><a href="history-book.html?day={day}">{history_title} · p. {day}</a> · <a href="index.html?lesson=history&amp;day={day}">Open notebook</a></dd>'
        english_entry=''
        for side,label,entry in [('grammar','Grammar',grammar[n-1]['days'][j]['title']),('composition','Composition',composition[n-1]['title']+' · '+stages[j])]:
            english_entry+=f'<dt>{label}</dt><dd><a href="english-book.html?subject={side}&amp;day={day}">{H(entry)} · p. {day}</a> · <a href="index.html?lesson={side}&amp;day={day}">Open notebook</a></dd>'
        reading_title,studio_title,seminars=workshops[day-1]
        workshop_entries=''.join(f'<dt>{label}</dt><dd><a href="workshop-book.html?subject={side}&amp;day={day}">{H(name)}</a> · <a href="index.html?lesson={side}&amp;day={day}">Open notebook</a></dd>' for side,label,name in [('reading','Literature',reading_title),('special','Specials',studio_title)])
        workshop_entries+=''.join(f'<dt>{H(side.title())} workshop</dt><dd><a href="index.html?lesson={side}&amp;day={day}">{H(title)}</a></dd>' for side,title in seminars.items())
        parts.append(f'<h3>{days[j]} · Day {day}</h3><dl>'+bible_entry+math_entry+workshop_entries+english_entry+history_entry+science_entry+''.join(f'<dt>{a}</dt><dd>{H(b)}</dd>' for a,b in zip(subjects[1:],t[1:]))+'</dl>')
    parts.extend(['<p><b>Friday check</b> · '+H(q)+'</p><details class="answer"><summary>Check your answer</summary>'+H(key)+'</details>','</details>'])
parts.append('<h2 id="checks">Quarter checks</h2>')
for title,items in checks:
    parts.append('<details><summary><strong>'+H(title)+'</strong></summary>')
    for a,b in items: parts.append('<p>'+H(a)+'</p><details class="answer"><summary>Check your answer</summary>'+H(b)+'</details>')
    parts.append('</details>')
parts+=['<h2 id="projects">Projects and scoring</h2>'+copy(project),'<h2>Teacher references</h2>']
for a,b,url in sources:parts.append('<p>'+H(b)+' <a href="'+url+'">'+H(a)+'</a></p>')
parts.append('<footer><a href="index.html">Return to the virtual classroom</a></footer></main><script>function openWeek(){const el=document.getElementById(location.hash.slice(1));if(el?.tagName==="DETAILS"){el.open=true;el.scrollIntoView()}}window.addEventListener("hashchange",openWeek);openWeek()</script><script type="module" src="offline.js"></script><script type="module" src="site-nav.js"></script></body></html>')
(out/'lesson-book.html').write_text(''.join(parts))
# A separate print layout puts one complete teaching week on each sheet.
pdf=canvas.Canvas(str(out/'Fifth-Grade-Year-Plan.pdf'),pagesize=(612,792))
pdf.setTitle('Maple Grove | Fifth-grade year plan, 1988–89')
green='#234638'; muted='#5d6259'; gold='#987534'
def paragraph(t,x,y,w,sz=10.8,lead=14.5,font='Helvetica',ink='#233029'):
    st=ParagraphStyle('text',fontName=font,fontSize=sz,leading=lead,textColor=HexColor(ink))
    p=Paragraph(t,st);_,h=p.wrap(w,800);p.drawOn(pdf,x,y-h);return y-h
def head(kicker,title):
    pdf.setFillColor(HexColor('#fcfaf3'));pdf.rect(0,0,612,792,fill=1,stroke=0)
    paragraph('MAPLE GROVE SCHOOL  /  LAKEVIEW',44,754,530,9,12,'Helvetica-Bold',green)
    paragraph(kicker,44,715,530,10,12,'Helvetica-Bold',gold)
    y=paragraph(escape(title),44,694,530,26,30,'Times-Bold',green)-12
    pdf.setStrokeColor(HexColor('#c1bda9'));pdf.line(44,y,568,y)
    return y-14
def end(y):
    if y<43:raise ValueError(('overflow',pdf.getPageNumber(),y))
    pdf.setFont('Helvetica',8.8);pdf.setFillColor(HexColor(muted));pdf.drawString(44,28,'MAPLE GROVE  /  FIFTH GRADE  /  1988–89');pdf.drawRightString(568,28,str(pdf.getPageNumber()));pdf.showPage()
def entries(y,items):
    for a,b in items:
        y=paragraph(escape(a),44,y,524,13,16,'Helvetica-Bold',green)-3
        y=paragraph(escape(b),44,y,524)-13
    return y
def bookmark(label,id,level=0):
    pdf.bookmarkPage(id);pdf.addOutlineEntry(label,id,level=level,closed=True)
y=head('TEACHER’S EDITION  /  36 WEEKS  /  180 DAYS','Your fifth-grade year')
bookmark('Start here','start')
y=entries(y,intro[:3])
y=paragraph('Find your place',44,y,524,14,18,'Helvetica-Bold',green)-5
for i,t in enumerate(quarters):
    y=paragraph(f'Quarter {i+1}  ·  {escape(t)}  ·  Weeks {i*9+1}–{i*9+9}  ·  Pages {4+9*i}–{12+9*i}',44,y,524)-5
y=paragraph('Pages 2–3 · Teaching guide and supplies<br/>Pages 40–41 · Mixed checks and answer keys<br/>Page 42 · Projects, scoring and teacher references<br/>Pages 43–46 · Literature, studio and workshop index<br/>Page 47 · Reading conferences and additional practice',44,y-5,524)
end(y)
y=head('TEACHING GUIDE  /  1 OF 2','How to teach a week');end(entries(y,intro[3:7]))
y=head('TEACHING GUIDE  /  2 OF 2','Reading, faith and specials')
y=entries(y,intro[7:]);y=entries(y,[('A sample reading conference','Ask the student to read a short passage aloud, retell it without looking, and reopen the page to support one inference. Note the words that caused trouble and return to them during spelling. For more challenge, compare the same event in a story and an informational account.'),('A sample math conference','Ask the student to solve one example with objects, then draw it and write a number sentence. If a subtraction error repeats, have the student estimate before solving and check by addition. For more challenge, ask for two different stories that fit the same equation.'),('When a reference or partner is unavailable','Use a library atlas, student dictionary or encyclopedia with an adult. A drawn model can replace a hands-on trial, but mark predicted results as predictions. Work alone by covering an answer, explaining your thinking aloud, then returning to the page as a second reader.')]);end(y)
for n,title,story,tasks,q,key,faith in weeks:
    ix=(n-1)//9
    y=head(f'QUARTER {ix+1}  /  WEEK {n:02}  /  DAYS {(n-1)*5+1}–{n*5}',title)
    if (n-1)%9==0:bookmark('Quarter '+str(ix+1)+' · '+quarters[ix],'q'+str(ix+1))
    bookmark(f'Week {n} · {title}','w'+str(n),1)
    y=paragraph(escape(story),44,y,524,12,15.2,'Times-Italic')-12
    for j,t in enumerate(tasks):
        y=paragraph(f'{days[j]}  ·  Day {(n-1)*5+j+1}',44,y,524,12.2,15,'Helvetica-Bold',green)-2
        lesson=bible[(n-1)*5+j]
        y=paragraph('<b>Bible</b>  '+escape(lesson['reference']+' · '+lesson['title']),44,y,524,10,12.7)-1
        reading_title,studio_title,seminars=workshops[(n-1)*5+j]
        for tag,task in zip(['Math','Reader / studio','History p. '+str((n-1)*5+j+1)],[math_plan[n-1][j][0]+f' (Arithmetic p. {(n-1)*5+j+1}).',reading_title.split(' · ')[0]+' / '+studio_title,history[n-1]['days'][j]['title']]):
            y=paragraph('<b>'+tag+'</b>  '+escape(task),44,y,524,9.5,11.5)-1
        sc_day=(n-1)*5+j+1
        y=paragraph('<b>Science</b>  '+escape(science[n-1]['cases'][j]['title'])+f' (Fieldbook p. {sc_day}).',44,y,524,10,12.7)-1
        label=grammar[n-1]['days'][j]['title']+' / '+stages[j]+' · '+composition[n-1]['title']
        y=paragraph('<b>English p. '+str(sc_day)+'</b>  '+escape(label),44,y,524,9.4,11.8)-2
    y=paragraph('<b>Friday check</b>  '+escape(q)+'  <i>'+escape(key)+'</i>',44,y-2,524,10,13)-6
    end(y)
for i in range(2):
    y=head('ASSESSMENT  /  ASK BEFORE SHOWING THE KEY','Quarter checks and answers')
    if not i:bookmark('Quarter checks','checks')
    for title,items in checks[2*i:2*i+2]:
        y=paragraph(title,44,y,524,14,17,'Helvetica-Bold',green)-5
        for a,b in items:
            y=paragraph(escape(a),44,y,524,10.4,13)-1
            y=paragraph('<i>'+escape(b)+'</i>',57,y,507,10,12.5,ink=muted)-7
    end(y)
y=head('TEACHER’S GUIDE  /  PROJECT CONFERENCES','Projects and scoring');bookmark('Projects and references','projects')
for a,b in project:
    y=paragraph('<b>'+escape(a)+'</b>  '+escape(b),44,y,524,10.4,13.5)-9
for a,b,url in sources:
    y=paragraph('<b>'+escape(a)+'</b>  '+escape(b)+'  <link href="'+url+'" color="#215749"><u>Source record</u></link>',44,y,524,9.7,12.6)-6
end(y)
for quarter in range(4):
    y=head(f'WORKSHOP INDEX  /  QUARTER {quarter+1}', 'Literature, studios and investigations')
    start=45*quarter
    for week in range(9):
        first=start+week*5
        y=paragraph('Week '+str(first//5+1)+' · '+escape(workshops[first][0].split(' · ')[0]),44,y,524,11.5,14,'Helvetica-Bold',green)-2
        y=paragraph(escape(workshops[first+4][1])+' · Friday studio',44,y,524,10,12)-1
        for d in range(first,first+5):
            for side,title in workshops[d][2].items():
                y=paragraph('Day '+str(d+1)+' · '+escape(side.title()+' · '+title),54,y,512,9.5,11.3)-1
        y-=5
    end(y)
y=head('TEACHING GUIDE  /  NOTEBOOKS', 'Conferences and additional practice')
bookmark('Conferences and additional practice','conferences')
y=entries(y,[
 ('Reading and composition','Use the daily example with the student. Ask for a different detail or a fresh paragraph. Each Friday, discuss one choice and ask for evidence. After submission, open the notebook conference. A teacher or adult can record a specific revision request or mark the first response demonstrated. In solo study the student can self-review and preserve successive drafts.'),
 ('Progress over time','Days 1, 90 and 180 contain independent reading and math checks. In reading, record an oral hesitation or self-correction. Use a new example after reteaching. Saved work lists the status of each submitted reading and composition paper.'),
 ('Earth and life science','Compare Moon observations on Day 83. Trace all four Earth systems on Days 94 and 97. Follow flowering-plant reproduction on Day 143 and classify rocks by formation evidence on Day 166.'),
 ('Civics and mathematics','Read the fictional clean-water policy on Day 95. Analyze town records on Days 168 and 170. Day 2 math checks zero placeholders in whole numbers and decimals. On Day 121 construct a shape Venn diagram.'),
 ('Studio enrichment','Find keyboarding on Day 5, crediting an image on Day 25, document editing on Day 55, concurrent scripts on Day 85 and a portfolio on Day 155. Art, music, PE and Spanish also include new short practical tasks.')
])
end(y)
pdf.save()
