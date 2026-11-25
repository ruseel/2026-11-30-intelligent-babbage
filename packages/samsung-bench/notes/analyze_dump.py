import json,glob,sys,re
d=sys.argv[1]
task=0;rows=[]
reqs=[json.load(open(f)) for f in sorted(glob.glob(d+'/req-*.json'))]
cur=None
for r in reqs:
    ms=r['messages']
    if len(ms)==2:
        task+=1; cur={'task':task,'turns':0,'in_chars':0,'results':[]}; rows.append(cur)
    cur['turns']+=1
    cur['in_chars']+=sum(len(m['content']) if isinstance(m['content'],str) else 0 for m in ms)
    last=ms[-1]
    if last['role']=='tool':
        # find the call that produced it
        call=[m for m in ms if m['role']=='assistant' and m.get('tool_calls')][-1]
        code=json.loads(call['tool_calls'][-1]['function']['arguments'])['code']
        cur['results'].append((len(last['content']),code[:220].replace('\n',' ')))
for c in rows:
    print('TASK',c['task'],'turns',c['turns'],'sum prompt chars',c['in_chars'])
    for n,code in c['results']: print('   result chars',n,'| code:',code)
