# -*- coding: utf-8 -*-
u"""過去の成績を、新しい結果データで作りなおす（年に1回、または結果が足されたとき）。

    python _art/tools/kako.py            … 作って見せるだけ（サイトは変えない）
    python _art/tools/kako.py --kaku     … サイトに書きこむ
    そのあと python -I _art/tools/keiko.py <はじめ> <おわり>

直すもの:
    js/race-data.js の RACE_STATS … 年間スケジュールで開く「過去の成績」
    carousel_web/ のデータ        … 重賞分析7枚のもと（keiko/ は keiko.py が作る）

もとは道場キット（KIT）の a.csv と race_name_<年>.csv、集計は KIT/インスタ投稿/v5生成。
**キットは読むだけ。** 一時フォルダに写してそこで動かす。写したものには2か所手を入れる:
    ・穴馬リスト ana_per.pkl を作るプログラムがキットに無いので、ここで作る
    ・前走のレース名を直近10回ぶんからしか引かないので、2015年以降ぜんぶから引く

レースは公式の名前と「第◯回」で1開催ずつさかのぼる。条件（場所・距離）では探さない。
それをやった旧版は、別のレースの勝ち馬が混ざっていた。
RACE_STATS は、いちばん新しい年のカレンダーと同じ競馬場・距離の回だけで集計する。
"""
import collections, csv, datetime, difflib, glob, io, json, os, pickle, re, shutil
import statistics as st, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KIT = os.path.abspath(os.path.join(ROOT, '..', '..', 'AFRO_HORSE_動画', 'keiba_douzyou_kit', 'keiba_predict'))

# ===== レース名と結果を読む =====
P=['','札幌','函館','福島','新潟','東京','中山','中京','京都','阪神','小倉']
Z=str.maketrans('０１２３４５６７８９ＳＣＴＨＦＪＮＩＫＥＢＡ','0123456789SCTHFJNIKEBA')
def nm():
    N={}
    for y in range(2015,datetime.date.today().year+1):
        for r in csv.DictReader(open(os.path.join(KIT,'race_name_%d.csv'%y),encoding='cp932',errors='replace')):
            if r['場コード'].isdigit() and int(r['場コード'])<=10 and r['データ区分']=='7' and r['グレードコード'] in ('A','B','C','D','F','G','H'):
                N[(r['開催年月日'],P[int(r['場コード'])],int(r['R']))]=r
    return N
def rows():
    N=nm();G={}
    for r in csv.DictReader(open(os.path.join(KIT,'a.csv'),encoding='cp932',errors='replace')):
        if not (r['Ｒ'] or '').strip().isdigit(): continue
        k=(''.join(x.strip().zfill(2) for x in r['日付(yyyy.mm.dd)'].split('.')),r['場所'].strip(),int(r['Ｒ']))
        if k in N: G.setdefault(k,[]).append(r)
    return N,G

N,G=rows()
def norm(s):
    s=s.replace('農林水産省賞典','').replace('ステークス','S').replace('カップ','C').replace(' ','').replace('　','').translate(Z)
    for a in ['日刊スポーツ賞','スポーツニッポン賞','産経賞','産経','報知杯','毎日放送賞','MBS賞','毎日','サンケイスポーツ杯','サンケイスポーツ賞','デイリー杯','テレビ東京杯','テレビ西日本賞','KBS京都賞','農林水産省','ディープインパクト記念','フジテレビ賞','ローレル競馬場賞','関西テレビ放送賞','関西テレビ放送','関西テレビ','日本中央競馬会','トヨタ賞','夕刊フジ賞','夕刊フジ杯','夕刊フジ','ラジオ日本賞','アーリントン']: s=s.replace(a,'')
    return s
J=lambda r:r['グレードコード'] in 'FGH'
def chain(k):
    """公式の回次を1つずつさかのぼる。名前がいちばん近いもの"""
    out=[k]
    while True:
        r=N[out[-1]];y=int(out[-1][0][:4]);t=int(r['重賞回次'] or 0);step=2 if '天皇賞' in r['競走名本題'] else 1
        if t-step<1: break
        c=[q for q in N if int(N[q]['重賞回次'] or 0)==t-step and y-2<=int(q[0][:4])<=y and q[0]<out[-1][0] and J(N[q])==J(r)]
        if not c: break
        f=lambda q:max(difflib.SequenceMatcher(None,norm(N[q]['競走名本題']),norm(r['競走名本題'])).ratio(),difflib.SequenceMatcher(None,N[q]['略称6字'],r['略称6字']).ratio())
        c.sort(key=f,reverse=True)
        if f(c[0])<0.45: break
        out.append(c[0])
    return out[::-1]
def fix(rs):
    M={c:i+1 for i,c in enumerate('①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱')}
    a=[]
    for x in rs:
        c=x['着順'].strip()
        a.append([99 if c in M else int(m.group()) if (m:=re.search(r'\d+',c.translate(Z))) else None,x])
    for c in [M[x['着順'].strip()] for x in rs if x['着順'].strip() in M]:
        for t in a:
            if t[0] and t[0]!=99 and t[0]>c: t[0]-=1
    return a
def surf(k): return G[k][0]['距離'][0]
def cond(k): return (k[1],int(N[k]['距離']))
def hu(x): return round(x)
NAME={'ロマンチックウォリ':'ロマンチックウォリアー'}
def calc(ch,course,dist,jump,widen=True):
    ch=[k for k in ch if k[0]>='2016' and k in G]
    same=lambda k:abs(cond(k)[1]-dist)<=(30 if jump else 0)  # 中山GJは計りなおしで4250→4260
    m=[k for k in ch if k[1]==course and same(k)]; wide=0
    if widen and len(m)<3:
        w=[k for k in ch if same(k)]
        if len(w)>len(m): m=w; wide=1
    if not m: return None
    kk=collections.Counter();ww=collections.Counter();pay=[];fav=0
    for k in m:
        a=fix(G[k]); t=[x for r,x in a if r and r<=3]
        for x in t:
            if x['脚質'].strip(): kk[x['脚質'].strip()]+=1
            w=int(x['枠番']); ww['1-3枠' if w<=3 else '4-5枠' if w<=5 else '6-8枠']+=1
        p=[int(x['３連単']) for r,x in a if r and r<=3 and x['３連単'].strip().isdigit()]
        if p: pay.append(p[0])
        else: print('3連単なし',k,N[k]['競走名本題'],[x['３連単'] for r,x in a][:3])
        w1=[x for r,x in a if r==1]
        if len(w1)!=1: print('1着の頭数',k,[x['馬名'] for x in w1])
        fav+=any(x['人気'].strip()=='1' for x in w1)
    W=[]
    for k in ch[::-1][:5]:
        w1=[x for r,x in fix(G[k]) if r==1]
        W.append({'y':k[0][:4],'h':'・'.join(NAME.get(x['馬名'].strip(),x['馬名'].strip()) for x in w1),'k':w1[0]['脚質'].strip(),'n':int(w1[0]['人気'])})
    med=hu(st.median(pay)); n=G[m[-1]][0]['芝(内・外)'].strip()
    out={'d':('障' if jump else surf(m[-1]))+str(dist),'n':n,'k':{a:hu(b*100/sum(kk.values())) for a,b in kk.most_common()},
      'w':{a:hu(ww[a]*100/sum(ww.values())) for a in ['1-3枠','4-5枠','6-8枠']},'h':hu(sum(pay)/len(pay)),'m':med,'mx':max(pay),
      'j':'堅め' if med<30000 else '荒れやすい' if med>=100000 else '中程度','f':hu(fav*100/len(m)),'s':len(m),'r':W}
    if wide: out['c']=1
    return out

# ===== RACE_STATS =====
def calendar():
    js=io.open(os.path.join(ROOT,'js','race-data.js'),encoding='utf-8').read()
    pat=r'\{\s*date:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*grade:\s*"([^"]+)",\s*course:\s*"([^"]+)",\s*dist:\s*"([^"]+)"'
    y=collections.defaultdict(list)
    for d,n,g,c,t in re.findall(pat,js): y[d[:4]].append((d,n,c,t))
    return js,y
def stats():
    js,Y=calendar(); last=max(Y); C={}
    for y in sorted(Y):                       # 新しい年ほど上書き
        for d,n,c,t in Y[y]:
            h=[k for k in N if k[0]==d.replace('-','') and k[1]==c and N[k]['距離']==re.sub(r'\D','',t)]
            f=lambda k:difflib.SequenceMatcher(None,norm(N[k]['競走名本題']),norm(n.translate(Z))).ratio()
            if len(h)>1: h=[max(h,key=f)]
            if h: C[n]=chain(h[0])
    # 日付が動いたレース（雪の代替など）は月と名前で拾う
    for y in sorted(Y):
        for d,n,c,t in Y[y]:
            if n in C: continue
            f=lambda k:difflib.SequenceMatcher(None,norm(N[k]['競走名本題']),norm(n.translate(Z))).ratio()
            h=sorted([k for k in N if k[0][:6]==d.replace('-','')[:6]],key=f,reverse=True)[:1]
            if h and f(h[0])>0.8: C[n]=chain(h[0]); print('日付ちがいで拾った',n,h[0])
    out={}
    for d,n,c,t in Y[last]:
        v=calc(C[n],c,int(re.sub(r'\D','',t)),t[0]=='障') if n in C else None
        if v: out[n]=v
        else: print('過去データなし',n)
    print(last,'年の条件で',len(out),'レース')
    return js,out

# ===== カルーセル7枚のデータ =====
DATA={'eight.json':'eight_all.json','slide2_show.json':'slide2_all.json','s3_show.json':'s3_all.json',
      'ketto4_show.json':'ketto4_all.json','s4_show.json':'s4_all.json','s5_show.json':'s5_all.json','s7_show.json':'s6_all.json'}
def carousel(tmp):
    I=os.path.join(tmp,'インスタ投稿'); V=os.path.join(I,'v5生成'); os.makedirs(V)
    src=os.path.join(KIT,'インスタ投稿')
    shutil.copy(os.path.join(KIT,'a.csv'),tmp)
    for f in glob.glob(os.path.join(src,'*.py'))+glob.glob(os.path.join(src,'*.json')): shutil.copy(f,I)
    for f in glob.glob(os.path.join(src,'v5生成','*.*')):
        if 'APIキー' not in f: shutil.copy(f,V)
    for f in glob.glob(os.path.join(V,'*.py')):
        s=io.open(f,encoding='utf-8').read(); t=s.replace(KIT,tmp)
        if t!=s: io.open(f,'w',encoding='utf-8').write(t)
    def patch(f,a,b):
        p=os.path.join(V,f); s=io.open(p,encoding='utf-8').read()
        if a not in s:
            if 'races_full' in s: return
            raise SystemExit('キットの作りが変わった: '+f)
        io.open(p,'w',encoding='utf-8').write(s.replace(a,b,1))
    patch('build_cache_all.py',"n=[len(v['eds'])","pickle.dump({rd['name']:assigned[rd['name']] for rd in defs if not G.is_decoy(rd)},open(os.path.join(SC,'races_full.pkl'),'wb'))\nn=[len(v['eds'])")
    patch('s3_build.py',"for rn,info in races.items():\n    if info['decoy']: continue\n    for e in info['eds']: name_of","for rn,eds in pickle.load(open(os.path.join(SC,'races_full.pkl'),'rb')).items():\n    for e in eds: name_of")
    env=dict(os.environ,PYTHONUTF8='1')
    def run(*fs):
        for f in fs:
            p=subprocess.run([sys.executable,f],cwd=V,env=env,capture_output=True,text=True,encoding='utf-8')
            if p.returncode: raise SystemExit(f+' で失敗\n'+p.stderr[-1500:])
    run('build_zenso.py','fix_kouchaku.py','build_cache_all.py')
    import pandas as pd
    races=pickle.load(open(os.path.join(V,'races_all.pkl'),'rb')); A=pd.read_pickle(os.path.join(V,'juusho_zenso.pkl'))
    for n,i in races.items():                 # 公式の名前とつき合わせる（回次が続いていること）
        k=[int(N[(''.join(x.strip().zfill(2) for x in e['date'].split('.')),e['place'],int(e['R']))]['重賞回次']) for e in i['eds']]
        step=2 if '天皇賞' in n else 1
        if any(b-a!=step for a,b in zip(k,k[1:])): raise SystemExit('回次がとんでいる '+n+str(k))
    A=A[A['着順_num'].notna()].copy(); A['単勝オッズ']=pd.to_numeric(A['単勝オッズ'],errors='coerce')
    A['着差_n']=pd.to_numeric(A['着差'],errors='coerce'); A['増減_n']=pd.to_numeric(A['馬体重増減'],errors='coerce')
    A['_k']=list(zip(A['日付'],A['場所'],A['Ｒ'].astype(int))); per={}
    for n,i in races.items():
        if i['decoy']: continue
        r=A[A['_k'].isin({(e['date'],e['place'],int(e['R'])) for e in i['eds']})]
        per[n]=r[(r['単勝オッズ']>=20)&(r['着順_num']<=5)&(r['着差_n']<=0.5)].sort_values('単勝オッズ',ascending=False,kind='mergesort')
    pickle.dump(per,open(os.path.join(V,'ana_per.pkl'),'wb'))
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda a:run(*a),[('keifu_test.py','blood_crs2.py','ketto_build4.py'),('hook3.py','make8.py'),
            ('slide2_gen.py','slide2_show.py'),('kaisai_build.py','s3_build.py'),('s4_build.py',),('s5_build.py','s5_show.py'),('s6_build.py',)]))
    run('台詞注文.py')
    L=lambda f:json.load(io.open(os.path.join(V,f),encoding='utf-8'))
    out={a:L(b) for a,b in DATA.items()}; od=L('台詞注文.json')
    out['台詞注文.json']={'禁止':od[0]['言ってはいけないこと'],'注文':{o['id']:{'c':o['chara'],'r':o['役割'],'j':o['字数'],'b':o['文の数'],'f':o['触れてよい事実'],'n':o['使ってよい数字']} for o in od}}
    return out

def kaku(p,t):
    io.open(p+'.tmp','w',encoding='utf-8',newline='').write(t); os.replace(p+'.tmp',p)
def main():
    js,S=stats()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp: D=carousel(tmp)
    m={}
    for x in D['eight.json']:
        q=re.search(r'例年(\d+)月',x.get('when','')); m[x['race']]={'month':int(q.group(1)) if q else 0,'grade':x.get('grade',''),'when':x.get('when','')}
    js=io.open(os.path.join(ROOT,'js','race-data.js'),encoding='utf-8',newline='').read()
    a=js.index('const RACE_STATS = ')+len('const RACE_STATS = '); o,e=json.JSONDecoder().raw_decode(js[a:])
    print('RACE_STATS で変わるレース',[n for n in S if o.get(n)!=S[n]])
    for f,d in D.items():
        old=json.load(io.open(os.path.join(ROOT,'carousel_web',f),encoding='utf-8')); print(f,'同じ' if old==d else '変わる')
    if '--kaku' not in sys.argv: print('見せるだけ。書きこむなら --kaku'); return
    kaku(os.path.join(ROOT,'js','race-data.js'),js[:a]+json.dumps(S,ensure_ascii=False,separators=(',',':'))+js[a+e:])
    for f,d in D.items(): kaku(os.path.join(ROOT,'carousel_web',f),json.dumps(d,ensure_ascii=False))
    p=os.path.join(ROOT,'carousel_web','index.html'); h=io.open(p,encoding='utf-8',newline='').read()
    i=h.rindex('= {',0,h.index('"month":'))+2; o,e=json.JSONDecoder().raw_decode(h[i:])
    if o!=m: kaku(p,h[:i]+json.dumps(m,ensure_ascii=False)+h[i+e:])
    print('書いた。次は keiko.py。race-data.js の RACE_STATS の注記の日付も直すこと')
if __name__=='__main__': main()
