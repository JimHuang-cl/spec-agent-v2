# Hand-run helpers for REQ-011 (written in the session, not a repo script). Source with: . tools/hand.sh
S=R5CXA1FBTFJ; R=/Users/ethanhsu/Desktop/pdr-spec-casebook/library/pdr/reel-creator-opus/android/runs/2026-12-09-r1b-manual-full
now(){ python3 -c 'import datetime;print(datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00","Z"))'; }
st(){ echo "$(now) $*" >> $R/activity.log; }
cs(){ echo "$1" > $R/.case; st case "$1"; }
dmp(){ for i in 1 2 3; do f=/sdcard/w$RANDOM.xml; o=$(adb -s $S shell uiautomator dump $f 2>&1); if echo "$o" | grep -q dumped; then adb -s $S exec-out cat $f; adb -s $S shell rm -f $f; return 0; fi; sleep 1; done; echo "DUMP-FAILED" >&2; return 1; }
shot(){ adb -s $S exec-out screencap -p > $R/screenshots/$1.png; st shot "$1"; }
ctr(){ dmp | grep -o 'text="[0-9]*/40 files[^"]*"' ; st texts; }
_log(){ # _log CMD X Y  (reads $R/.src.xml; writes taps.jsonl + actions.jsonl)
python3 - "$R" "$1" "$2" "$3" "$4" <<'PY'
import sys,re,json,os,datetime
R,cmd,x,y,shot=sys.argv[1:6]; x=int(x); y=int(y)
xml=open(f'{R}/.src.xml').read() if os.path.exists(f'{R}/.src.xml') else ''
nodes=[]
for m in re.finditer(r'<node ([^>]*)>',xml):
  a=dict(re.findall(r'([\w-]+)="([^"]*)"',m.group(1)))
  b=list(map(int,re.findall(r'\d+',a.get('bounds','[0,0][0,0]'))))
  if len(b)==4: nodes.append((a,b))
hit=[(a,b) for a,b in nodes if b[0]<=x<=b[2] and b[1]<=y<=b[3]]
area=lambda b:(b[2]-b[0])*(b[3]-b[1])
named=sorted([h for h in hit if h[0].get('resource-id') or h[0].get('text') or h[0].get('content-desc')],key=lambda h:area(h[1]))
clk=sorted([h for h in hit if h[0].get('clickable')=='true'],key=lambda h:area(h[1]))
def el(h):
  a,b=h; d={'id':a.get('resource-id','').split('/')[-1],'cls':a.get('class','').split('.')[-1],'box':[b[0],b[1],b[2]-b[0],b[3]-b[1]]}
  if a.get('text'): d['text']=a['text']
  if a.get('content-desc'): d['desc']=a['content-desc']
  return d
if clk and (clk[0][0].get('resource-id') or clk[0][0].get('text') or clk[0][0].get('content-desc')): named=[clk[0]]+named
e=el(named[0]) if named else None
if e and clk and clk[0]!=named[0]:
  c=el(clk[0]); cb=clk[0][1]
  lab=[a.get('text') for a,b in nodes if a.get('text') and cb[0]<=b[0] and b[2]<=cb[2] and cb[1]<=b[1] and b[3]<=cb[3]]
  if lab: c['label']=lab[0]
  e['click']=c
t=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')
case=open(f'{R}/.case').read().strip() if os.path.exists(f'{R}/.case') else ''
act={'at':t,**({'case':case} if case else {}),'cmd':cmd,'args':[str(x),str(y)],**({'el':e} if e else {})}
open(f'{R}/actions.jsonl','a').write(json.dumps(act,ensure_ascii=False)+'\n')
if cmd=='tap':
  te=None
  if e: te={'type':e['cls'],'name':e.get('id') or e.get('desc',''),'label':e.get('text') or e.get('desc') or (e.get('click') or {}).get('label',''),'value':'','x':e['box'][0],'y':e['box'][1],'w':e['box'][2],'h':e['box'][3]}
  open(f'{R}/taps.jsonl','a').write(json.dumps({'t':t,'cmd':'tap','case':case,'x':x,'y':y,'win':'1080x2340','el':te,'shot':shot},ensure_ascii=False)+'\n')
print(json.dumps(e,ensure_ascii=False)[:160] if e else 'no element')
PY
}
tp(){ # tp X Y : tap with the element and a screenshot before the press
  n=$(date +%Y%m%d-%H%M%S)-$RANDOM; dmp > $R/.src.xml 2>/dev/null
  adb -s $S exec-out screencap -p > $R/screenshots/taps/$n.png && sips -s format jpeg -s formatOptions 60 -Z 640 $R/screenshots/taps/$n.png --out $R/screenshots/taps/$n.jpg >/dev/null 2>&1 && rm -f $R/screenshots/taps/$n.png
  _log tap $1 $2 screenshots/taps/$n.jpg; adb -s $S shell input tap $1 $2; st tap $1 $2; }
tq(){ # tq X Y : quick tap, element from the last dump in $R/.src.xml (for fast repeated taps)
  _log tap $1 $2 "" >/dev/null; adb -s $S shell input tap $1 $2; st tap $1 $2; }
sw(){ adb -s $S shell input swipe $1 $2 $3 $4 ${5:-600}; st drag $1 $2 $3 $4; _log drag $1 $2 "" >/dev/null; }
key(){ adb -s $S shell input keyevent KEYCODE_$1; st key $1; echo "{\"at\":\"$(now)\",\"case\":\"$(cat $R/.case 2>/dev/null)\",\"cmd\":\"$(echo $1|tr A-Z a-z)\",\"args\":[]}" >> $R/actions.jsonl; }
rec(){ # rec ID Result Disposition "Actual" "evidence ..."
python3 - "$R" "$@" <<'PY'
import sys,csv,datetime
R,i,res,disp,act,ev=sys.argv[1:7]
f=f'{R}/results.csv'; rows=list(csv.DictReader(open(f,encoding='utf-8-sig'))); hdr=list(rows[0].keys())
t=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')
for r in rows:
  if r['ID']==i: r.update({'Result':res,'Disposition':disp,'Actual':act,'Evidence':ev,'Recorded At':t})
w=csv.DictWriter(open(f,'w',newline='',encoding='utf-8-sig'),hdr); w.writeheader(); w.writerows(rows)
from collections import Counter; print(i,res,dict(Counter(r['Result'] for r in rows)))
PY
st set "$1" "$2"; }
