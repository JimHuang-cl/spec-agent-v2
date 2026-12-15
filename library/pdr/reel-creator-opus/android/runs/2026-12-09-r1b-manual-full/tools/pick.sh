# pick KIND N : tap N unselected, fully visible cells (KIND = 5s | photo | any) on the current grid, one fresh dump per tap
pick(){ k=$1; n=$2; for i in $(seq 1 $n); do dmp > $R/.src.xml; xy=$(python3 - $R/.src.xml $k <<'PY'
import sys,re
x=open(sys.argv[1]).read(); k=sys.argv[2]
cells=[];durs=[]
for m in re.finditer(r'<node ([^>]*)>',x):
  a=dict(re.findall(r'([\w-]+)="([^"]*)"',m.group(1))); b=list(map(int,re.findall(r'\d+',a.get('bounds',''))))
  if a.get('resource-id','').endswith('select_view'): cells.append((b,a.get('selected')=='true'))
  if a.get('resource-id','').endswith('duration_text'): durs.append((b,a.get('text')))
for b,s in cells:
  if s or b[1]<580 or b[3]>1790 or b[3]-b[1]<250: continue
  d=[t for db,t in durs if b[0]<=db[0]<=b[2] and b[1]<=db[1]<=b[3]]
  if k=='5s' and d!=['00:05']: continue
  if k=='photo' and d: continue
  print((b[0]+b[2])//2,(b[1]+b[3])//2); break
PY
); [ -z "$xy" ] && { echo "no free $k cell"; return 1; }; tq ${=xy}; sleep 0.8; done; }
# cell DUR : print the centre of the first fully visible cell whose length tag reads DUR (selected or not)
cell(){ dmp > $R/.src.xml; python3 - $R/.src.xml "$1" <<'PY'
import sys,re
x=open(sys.argv[1]).read(); want=sys.argv[2]; cells=[]; durs=[]
for m in re.finditer(r'<node ([^>]*)>',x):
  a=dict(re.findall(r'([\w-]+)="([^"]*)"',m.group(1))); b=list(map(int,re.findall(r'\d+',a.get('bounds',''))))
  if a.get('resource-id','').endswith('select_view'): cells.append(b)
  if a.get('resource-id','').endswith('duration_text'): durs.append((b,a.get('text')))
for b in cells:
  if b[1]<580 or b[3]>1790 or b[3]-b[1]<250: continue
  if any(t==want and b[0]<=db[0]<=b[2] and b[1]<=db[1]<=b[3] for db,t in durs): print((b[0]+b[2])//2,(b[1]+b[3])//2); break
PY
}
