"""Validate the exact user-selected guide, portable links, scope and publication budget."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
import argparse, hashlib, json, os, re, struct, subprocess
ROOT=Path(__file__).resolve().parents[1]
GUIDE="e41c8fdbdf549304220d70487aa102d532c85ca87bc9f52538c721a221ae7c7f"
class Page(HTMLParser):
    def __init__(self):super().__init__();self.ids=[];self.refs=[];self.cards=[];self.case_data="";self.in_case_data=False;self.base=""
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="base":self.base=a.get("href","");return
        if tag=="script" and a.get("id")=="case-data":self.in_case_data=True
        if "id" in a:self.ids.append(a["id"])
        if tag=="article" and "data-id" in a:self.cards.append(a["data-id"])
        for k in ["href","src","poster"]:
            if a.get(k):self.refs.append(a[k])
    def handle_data(self,text):
        if self.in_case_data:self.case_data+=text
    def handle_endtag(self,tag):
        if tag=="script":self.in_case_data=False
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    parser=argparse.ArgumentParser();parser.add_argument("--site");parser.add_argument("--require-tracked-sources",action="store_true");args=parser.parse_args()
    site=Path(args.site).resolve() if args.site else (ROOT/"dist").resolve()
    data=json.loads((site/"research.json").read_text(encoding="utf-8"))
    ids={t["id"] for t in data["tools"]}
    if len(ids)!=15 or len(data["routes"])!=5:raise ValueError("Coverage must be15tools/5routes")
    source=ROOT/"assets/creative-tools-overview.png";image=site/"assets/creative-tools-overview.png"
    if sha(source)!=GUIDE or sha(image)!=GUIDE:raise ValueError("Original guide bytes changed")
    raw=image.read_bytes()
    if raw[:8]!=b"\x89PNG\r\n\x1a\n" or struct.unpack(">II",raw[16:24])!=(3200,10440):raise ValueError("Guide dimensions differ")
    pages={};failures=[];references=0
    for p in site.rglob("*.html"):
        text=p.read_text(encoding="utf-8")
        if re.search(r"https?://(?:127\.0\.0\.1|localhost)|(?<![A-Za-z])[A-Za-z]:[\\/]|server_session|artifact_primary",text):failures.append([str(p.relative_to(site)),"local-only information"])
        page=Page();page.feed(text);pages[p.resolve()]=page
        if len(page.ids)!=len(set(page.ids)):failures.append([str(p.relative_to(site)),"duplicate ids"])
    main_page=pages[site/"index.html"]
    opus_page=pages[site/"studies/opus.html"]
    opus_cases=json.loads((site/"details/opus/selected-cases.json").read_text(encoding="utf-8"))
    if not opus_page.case_data:failures.append(["studies/opus.html","complete three-case player missing"])
    elif json.loads(opus_page.case_data)!=opus_cases:failures.append(["studies/opus.html","embedded case data differs"])
    if [c["slug"] for c in opus_cases]!=["lexnlin-241739","anduraio-570761","nathanwilbanks-981110"]:failures.append(["opus","three-case coverage differs"])
    for case in opus_cases:
        if case["adaptationStatus"]!="Draft only; not executed or rendered.":failures.append([case["slug"],"unexecuted adaptation status changed"])
        for key in ["original","remake","poster","remakePoster"]:
            if not case["media"][key].startswith("https://media.skillry.dev/opus-5-5/"+case["slug"]+"/"):failures.append([case["slug"],"attributed remote source differs",key])
    if set(main_page.cards)!=ids:failures.append(["index.html","tool coverage differs"])
    if 'assets/creative-tools-overview.png' not in main_page.refs:failures.append(["index.html","original guide not used"])
    for path,page in pages.items():
        for ref in page.refs:
            u=urlsplit(ref)
            if u.scheme or u.netloc:continue
            references+=1
            base=(path.parent/unquote(urlsplit(page.base).path)).resolve() if page.base else path.parent
            target=(base/unquote(u.path)).resolve() if u.path else (base/"index.html" if page.base else path)
            if target.is_dir():target=target/"index.html"
            if not target.is_relative_to(site) or not target.is_file():failures.append([str(path.relative_to(site)),ref]);continue
            if u.fragment and target in pages and unquote(u.fragment) not in pages[target].ids:failures.append([str(path.relative_to(site)),ref,"missing anchor"])
    for t in data["tools"]:
        if not (site/"studies"/(t["id"]+".html")).is_file() or not (site/"notes"/(t["id"]+".md")).is_file():failures.append([t["id"],"missing study/record"])
        else:
            note=(site/"notes"/(t["id"]+".md")).read_text(encoding="utf-8")
            if t["repo"] not in note and t["source"] not in note:failures.append([t["id"],"record lost its official source URL"])
    for name in ["app.js","map.js","research.json","source-manifest.json","verification.json"]:
        text=(site/name).read_text(encoding="utf-8")
        if re.search(r"https?://(?:127\.0\.0\.1|localhost)|(?<![A-Za-z])[A-Za-z]:[\\/]|server_session|artifact_primary",text):failures.append([name,"local-only information"])
    media=json.loads((ROOT/"publication-media.json").read_text(encoding="utf-8"))
    media["files"]+=json.loads((ROOT/"detail-media.json").read_text(encoding="utf-8"))["files"]
    for item in media["files"]:
        if sha(site/item["path"])!=item["sha256"]:failures.append([item["path"],"media checksum"])
    manifest=json.loads((site/"source-manifest.json").read_text(encoding="utf-8"))
    for item in manifest["media"]:
        if sha(site/item["image"])!=item["sha256"]:failures.append([item["image"],"thumbnail checksum"])
    total=sum(p.stat().st_size for p in site.rglob("*") if p.is_file())
    if total>96*1024*1024:failures.append(["site","exceeds96MiB"])
    coverage=json.loads((site/"research-coverage.json").read_text(encoding="utf-8"))
    tracked=None
    if args.require_tracked_sources or os.environ.get('GITHUB_ACTIONS')=='true':
        repo=ROOT.parents[1];tracked=set(subprocess.check_output(['git','ls-files','--','projects/0031-creative-tools-hub'],cwd=repo,text=True).splitlines())
    if {b["id"] for b in coverage["bundles"]}!=ids or coverage["source_projects"]!=14:failures.append(["coverage","library/source-project coverage differs"])
    for bundle in coverage["bundles"]:
        if not (site/"details"/bundle["id"]/"documents.html").is_file():failures.append([bundle["id"],"full document index missing"])
        for item in bundle["files"]:
            if not (site/item["path"]).is_file():failures.append([bundle["id"],item["path"],"captured artifact omitted"])
            if tracked is not None and 'projects/0031-creative-tools-hub/'+item['path'] not in tracked:failures.append([item['path'],'source is present locally but absent from Git'])
        if bundle['kind']=='complete-export':
            native=(site/bundle['entry']).read_text(encoding='utf-8')
            legacy=(site/'studies'/(bundle['id']+'.html')).read_text(encoding='utf-8')
            if re.sub(r'<base href="[^"]*">','',legacy,count=1)!=native:failures.append([bundle['id'],"full native study was replaced by an abridged page"])
    for p in site.rglob("*"):
        if p.is_file() and any(x in p.relative_to(site).parts for x in [".local",".cache","node_modules","__pycache__"]):failures.append([str(p.relative_to(site)),"excluded folder"])
    report={"tools":15,"source_projects":14,"routes":5,"pages":len(pages),"opus_cases":len(opus_cases),"captured_source_files":coverage["source_files"],"references":references,"guide_sha256":GUIDE,"dimensions":[3200,10440],"media_files":len(media["files"]),"total_bytes":total,"failures":failures}
    (ROOT/"publication-checks.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,ensure_ascii=False))
    if failures:raise SystemExit(1)
if __name__=="__main__":main()
