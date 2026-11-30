"""Export full existing research, preserve native interactions, and expose every exclusion."""
from pathlib import Path
from html import escape as esc
from urllib.parse import unquote, urlsplit
import hashlib, json, os, posixpath, re, shutil

ROOT=Path(__file__).resolve().parents[1]
LINK=re.compile(r'(!?)\[([^\]]*)\]\(((?:[^()]|\([^()]*\))*)\)')

def relative(target,current):return posixpath.relpath(target,current.parent.as_posix())

def shell(title,body,relative_root):
    style='body{margin:0;background:#f3f1e8;color:#29483c;font:16px/1.9 system-ui,"Microsoft YaHei",sans-serif}main{max-width:1120px;margin:auto;padding:28px 24px 80px}a{color:#385c43;text-underline-offset:4px}h1,h2,h3{font-family:SimSun,serif;font-weight:400;line-height:1.5}h1{font-size:36px}h2{font-size:27px;margin-top:40px}nav,.actions{display:flex;flex-wrap:wrap;gap:18px}nav{padding:12px 0 22px;border-bottom:1px solid #bdc7b0}.intro,.boundary{padding:18px 22px;background:#e4eadb}.boundary{border-left:3px solid #718367}article{border-top:1px solid #b7c5ac;padding:22px 0}section{margin:24px 0}img,video{max-width:100%;height:auto}video{width:100%;background:#111c15}pre{background:#e7eadf;white-space:pre-wrap;overflow-wrap:anywhere;padding:18px}code{font-size:.88em}table{width:100%;border-collapse:collapse;display:block;overflow:auto}th,td{min-width:150px;border:1px solid #bcc8b2;padding:12px;vertical-align:top;text-align:left}th{background:#e4eadc}.pair{display:grid;grid-template-columns:1fr 1fr;gap:22px}.unavailable,small{color:#6b755f;font-size:14px}.document{overflow-wrap:anywhere}.counts{font-size:18px}.pill{display:inline-block;padding:3px 10px;background:#e1e8d7;font-size:14px}.doc-list{display:flex;gap:12px 22px;flex-wrap:wrap}@media(max-width:700px){main{padding:18px 16px 50px}h1{font-size:29px}.pair{grid-template-columns:1fr}th,td{min-width:180px}}'
    return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><link rel="icon" href="'+relative_root+'assets/mark.svg"><style>'+style+'</style></head><body><main><nav><a href="'+relative_root+'index.html">返回15库总览</a><a href="'+relative_root+'coverage.html">逐库覆盖清单</a><a href="'+relative_root+'map.html">原始汇总图</a></nav>'+body+'</main></body></html>'

def render_markdown(text,path,site,excluded):
    def inline(value):
        cursor=0;pieces=[]
        for match in LINK.finditer(value):
            pieces.append(esc(value[cursor:match.start()]));image,label,url=match.groups();u=urlsplit(url)
            label=esc(label)
            if u.scheme in ['https','http']:
                target=url
            elif u.scheme or u.netloc:
                target=''
            else:
                file=(path.parent/unquote(u.path)).resolve() if u.path else path
                if file.is_relative_to(site) and file.is_file():
                    if file.suffix=='.md' and (file.is_relative_to(site/'details') or file.parent==site and file.name in ['README.md','publication.md','COMPLETENESS_AUDIT.md','THIRD_PARTY_NOTICES.md']):file=file.with_suffix('.html')
                    target=os.path.relpath(file, path.parent).replace('\\','/')
                    if u.fragment:target+='#'+u.fragment
                else:
                    target='';excluded.append({'document':path.relative_to(site).as_posix(),'reference':url,'label':match[2],'reason':'未收录的重复产物、运行依赖或历史工程引用；原文保留，可核对本库范围说明。'})
            if target:
                pieces.append('<img loading="lazy" src="'+esc(target,quote=True)+'" alt="'+label+'">' if image else '<a href="'+esc(target,quote=True)+'">'+label+'</a>')
            else:pieces.append('<span class="unavailable">'+label+'（未收录的工程引用，见保留范围）</span>')
            cursor=match.end()
        pieces.append(esc(value[cursor:]));out=''.join(pieces)
        out=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',out)
        return re.sub(r'`([^`]+)`',r'<code>\1</code>',out)
    lines=text.splitlines();result=[];i=0;seen={}
    while i<len(lines):
        line=lines[i]
        if line.startswith('```'):
            i+=1;code=[]
            while i<len(lines) and not lines[i].startswith('```'):code.append(lines[i]);i+=1
            result.append('<pre>'+esc('\n'.join(code))+'</pre>')
        elif line.startswith('|'):
            rows=[]
            while i<len(lines) and lines[i].startswith('|'):
                if not re.fullmatch(r'[\s|:\-]+',lines[i]):rows.append(lines[i].strip().strip('|').split('|'))
                i+=1
            result.append('<table>'+''.join('<tr>'+''.join('<'+('th' if j==0 else 'td')+'>'+inline(c.strip())+'</'+('th' if j==0 else 'td')+'>' for c in row)+'</tr>' for j,row in enumerate(rows))+'</table>');continue
        elif line.startswith('#'):
            level=min(4,len(line)-len(line.lstrip('#'))+1);heading=line.lstrip('# ');anchor=re.sub(r'[^\w\s-]','',heading).strip().lower().replace(' ','-');count=seen.get(anchor,0);seen[anchor]=count+1;anchor=anchor+('-'+str(count) if count else '');result.append(f'<h{level} id="'+esc(anchor,quote=True)+'">'+inline(heading)+f'</h{level}>')
        elif line.strip():result.append('<p>'+inline(line)+'</p>')
        i+=1
    return ''.join(result)

def toolbar(page,entry):
    parent=Path(entry).parent.as_posix()
    root=posixpath.relpath('.',parent)+'/'
    key=Path(entry).parts[1]
    bar='<aside class="research-toolbar"><a href="'+root+'index.html#tool-'+key+'">返回15库总览</a><a href="'+root+'details/'+key+'/documents.html">完整资料与比较</a><a href="'+root+'coverage.html#'+key+'">覆盖与验证范围</a></aside>'
    css='<style>.research-toolbar{display:flex;gap:16px;flex-wrap:wrap;padding:12px 18px;background:#e5eadc;color:#2c4c37;font:14px/1.7 system-ui,sans-serif;border-bottom:1px solid #b4c1aa;position:relative;z-index:9999}.research-toolbar a{color:inherit}</style>'
    if '<head' in page:page=page.replace('</head>',css+'</head>',1)
    else:page=page.replace('<style>',css+'<style>',1)
    if '<body' in page:page=re.sub(r'(<body[^>]*>)',lambda m:m[1]+bar,page,count=1)
    elif '<main>' in page:page=page.replace('<main>',bar+'<main>',1)
    return page

def build(site):
    site=Path(site).resolve();report=json.loads((ROOT/'research-coverage.json').read_text(encoding='utf-8'))
    excluded=[];native_pages=0;documents=0
    for bundle in report['bundles']:
        for item in bundle['files']:
            source=ROOT/item['path'];blob=source.read_bytes()
            if item['comparison']=='LF-text':blob=blob.replace(b'\r\n',b'\n')
            if hashlib.sha256(blob).hexdigest()!=item['sha256']:raise ValueError('Captured study changed without inventory update: '+item['path'])
            destination=site/item['path'];destination.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(source,destination)
    for bundle in report['bundles']:
        key=bundle['id'];docs=[]
        for name in bundle['documents']:
            path=site/'details'/key/name
            body='<p class="pill">原研究全文 · 历史日期与执行状态保留</p><div class="document">'+render_markdown(path.read_text(encoding='utf-8'),path,site,excluded)+'</div><p><a href="'+esc(path.name)+'">下载Markdown原文</a></p>'
            relative_root=posixpath.relpath('.',path.parent.relative_to(site).as_posix())+'/'
            path.with_suffix('.html').write_text(shell(bundle['name']+' · '+Path(name).stem,body,relative_root),encoding='utf-8');documents+=1
            docs.append((name,Path(name).with_suffix('.html').as_posix()))
        if bundle['kind']=='complete-export':
            entry=bundle['entry']
            if key=='effectcraft':
                entry='details/effectcraft/web/index.html';path=site/entry;path.parent.mkdir(parents=True,exist_ok=True)
                body='<h1>EffectCraft · 初稿与修改版</h1><p class="intro">在相同水彩底片上修改新增文字。V1遮住原素材文字，V2将标题移到右上方并改色、改文案。以下为真实CPU原生导出，均6秒、无声音。</p><div class="pair"><section><h2>V1 初稿</h2><video controls playsinline preload="metadata" src="../../../media/effectcraft-v1.mp4"></video></section><section><h2>V2 修改版</h2><video controls playsinline preload="metadata" src="../../../media/effectcraft-v2.mp4"></video></section></div><img src="../assets/title-comparison.jpg" alt="同帧文字、颜色和位置返修对照"><p>V1／V2导出1.882／1.962秒；已编写参数调用0.0052秒，均不代表人工制作总工时。</p><p class="boundary">只验证原生CPU脚本合成。未验桌面UI、GPU、音频、复杂三维合成或全部效果。工程下载已脱敏，需要重新关联底片，未验证异机重开。</p><p><a href="../documents.html">完整BRIEF、研究与计时／验证记录</a></p>'
                path.write_text(shell('EffectCraft · 两版真实导出',body,'../../../'),encoding='utf-8')
            native_paths=[site/f['path'] for f in bundle['files'] if Path(f['path']).suffix=='.html']
            if key=='effectcraft':native_paths.append(site/entry)
            for path in native_paths:
                relative=path.relative_to(site).as_posix();text=toolbar(path.read_text(encoding='utf-8'),relative);path.write_text(text,encoding='utf-8');native_pages+=1
            original=(site/entry).read_text(encoding='utf-8');base='../'+Path(entry).parent.as_posix()+'/'
            original=original.replace('<head>','<head><base href="'+base+'">',1) if '<head>' in original else original.replace('<html lang="zh-CN">','<html lang="zh-CN"><base href="'+base+'">',1)
            (site/'studies'/(key+'.html')).write_text(original,encoding='utf-8')
        else:
            links=''.join('<p><a href="'+esc(url,quote=True)+'">'+esc(label)+'</a></p>' for label,url in bundle['links'])
            body='<h1>'+esc(bundle['name'])+' · 完整研究入口</h1><p class="intro">'+esc(bundle['inventory'])+'</p>'+links+'<p class="boundary">'+esc(bundle['boundary'])+'</p><p>这里复用已经独立公开的完整项目。原本的阶段摘要与当前公开研究日期分别保留。</p><p><a href="../notes/'+key+'.md">11月17阶段摘要</a></p>'
            (site/'studies'/(key+'.html')).write_text(shell(bundle['name']+' · 完整研究入口',body,'../'),encoding='utf-8')
        root=site/'details'/key;root.mkdir(parents=True,exist_ok=True)
        links=''.join('<p><a href="'+esc(url,quote=True)+'">'+esc(label)+'</a></p>' for label,url in bundle['links'])
        if bundle['kind']=='complete-export':
            links='<p><a href="'+posixpath.relpath(bundle['entry'],'details/'+key)+'">完整原专题与实际交互</a></p>'+''.join('<p><a href="'+esc(url)+'">'+esc(url)+'</a></p>' for url in bundle.get('supplemental_entries',[]))
        doclinks=''.join('<p><a href="'+esc(url)+'">'+esc(label)+'</a> · <a href="'+esc(label)+'">原文下载</a></p>' for label,url in docs)
        datafiles=''.join('<p><a href="'+esc(posixpath.relpath(f['path'],'details/'+key))+'">'+esc(posixpath.relpath(f['path'],'details/'+key))+'</a></p>' for f in bundle['files'] if Path(f['path']).suffix in ['.json','.ecproj','.diff'] or 'LICENSE' in f['path'] or 'NOTICE' in f['path'])
        scope=''.join('<li>'+esc(item['path'])+'：'+esc(item['reason'])+'</li>' for item in bundle['explicit_exclusions'])
        body='<h1>'+esc(bundle['name'])+' · 完整资料与比较</h1><p class="intro">'+esc(bundle['inventory'])+'</p>'+links+'<h2>研究全文、任务与比较</h2>'+doclinks+'<h2>原数据、验证与许可</h2><details><summary>展开可回查文件</summary>'+datafiles+'</details><h2>保留范围</h2><p class="boundary">'+esc(bundle['boundary'])+'</p><ul>'+scope+'</ul>'
        (root/'documents.html').write_text(shell(bundle['name']+' · 资料目录',body,'../../'),encoding='utf-8')
    cards=[]
    for b in report['bundles']:
        docs='details/'+b['id']+'/documents.html'
        cards.append('<article id="'+b['id']+'"><p class="pill">'+esc(b['source_project'])+'</p><h2>'+esc(b['name'])+'</h2><p><strong>本地已有：</strong>'+esc(b['inventory'])+'</p><p><strong>首次汇总缺失／入口滞后：</strong>'+esc(b['omitted_at_first_publication'])+'</p><p><strong>本次接入：</strong>'+('复用现有独立公开项目与完整索引。' if b['kind']=='reused-public' else '保留原网页、案例／比较／任务／验证资料与必要运行依赖。')+'</p><p class="boundary"><strong>仍需保持的边界：</strong>'+esc(b['boundary'])+'</p><div class="actions"><a href="studies/'+b['id']+'.html">完整专题</a><a href="'+docs+'">完整资料与比较</a><a href="index.html#tool-'+b['id']+'">回到价值与场景</a></div></article>')
    causes=''.join('<li>'+esc(x)+'</li>' for x in report['cause'])
    exclusion_html=''.join('<li>'+esc(x['document'])+'：'+esc(x['label'])+' → '+esc(x['reference'])+'；'+esc(x['reason'])+'</li>' for x in excluded)
    body='<header><p>2026.11.30 · 对照本地原研究与公开版本</p><h1>研究覆盖与完整入口</h1><p class="counts">15个库 · 14个原研究项目 · 12份完整专题导出 · 2个既有公开项目复用</p><p class="intro">先看每个库实际有多少案例、对照和任务，再进入原专题与全文。研究汇总完整性和工具能力验证是两个状态；未执行的任务继续明确标注。</p><p><a href="studies/opus.html">直接看@LexnLin倒悬建筑与三案例</a> · <a href="research-coverage.json">下载逐项源文件与指纹清单</a></p></header><h2>这次为什么要统一补齐</h2><ol>'+causes+'</ol><p>本次以原项目的案例、对照版本、完整任务、交互、来源和验证记录逐项对账。原始3200×10440汇总图继续沿用；详细内容和后续研究以此清单与完整专题为准。</p>'+''.join(cards)+'<section><h2>明确保留在工程中的内容</h2><p>运行依赖、重复中间编码、全量可再生成抽帧、未完成snapshot和模型／软件安装包不作为已发布的研究结果。下列原文引用未变成可用公开链接，均明确记录原因。</p><details><summary>查看未收录的工程引用（'+str(len(excluded))+'项）</summary><ul>'+exclusion_html+'</ul></details></section>'
    (site/'coverage.html').write_text(shell('15库研究覆盖与完整入口',body,''),encoding='utf-8')
    report['export']={'native_pages':native_pages,'rendered_documents':documents,'explicit_unresolved_references':excluded}
    (site/'research-coverage.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    for name in ['README.md','publication.md','COMPLETENESS_AUDIT.md','THIRD_PARTY_NOTICES.md']:
        path=site/name
        body='<div class="document">'+render_markdown(path.read_text(encoding='utf-8'),path,site,excluded)+'</div>'
        output=path.with_suffix('.html');output.write_text(shell(Path(name).stem,body,''),encoding='utf-8')
    shutil.copyfile(site/'COMPLETENESS_AUDIT.html',site/'audit.html')
    return {'native_pages':native_pages,'documents':documents,'explicit_unresolved':len(excluded)}
