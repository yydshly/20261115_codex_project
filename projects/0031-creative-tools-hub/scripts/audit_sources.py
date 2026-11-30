"""Read-only comparison of original research against the declared captured snapshot."""
from pathlib import Path
import argparse, hashlib, json

ROOT=Path(__file__).resolve().parents[1]
EXTENSIONS={'.html','.css','.js','.mjs','.json','.md','.txt','.svg','.png','.jpg','.jpeg','.webp','.woff2','.srt','.diff','.ecproj','.cmd'}
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--source-root',required=True,help='Directory containing the original numbered research projects')
    parser.add_argument('--output')
    args=parser.parse_args();source=Path(args.source_root).resolve()
    report=json.loads((ROOT/'research-coverage.json').read_text(encoding='utf-8'))
    changed=[];missing=[];unreviewed=[];checked=0;unavailable=[]
    for bundle in report['bundles']:
        project=source/bundle['source_project']
        if not project.is_dir():unavailable.append(bundle['source_project']);continue
        for item in bundle['files']:
            path=source/item['source'];checked+=1
            if not path.is_file():missing.append(item['source'])
            elif sha(path)!=item['source_sha256']:changed.append(item['source'])
        if bundle['kind']=='reused-public':
            for item in bundle.get('reused_source_documents',[]):
                path=source/item['source'];checked+=1
                if not path.is_file():missing.append(item['source'])
                elif sha(path)!=item['source_sha256']:changed.append(item['source'])
            continue
        known={item['source'] for item in bundle['files']}
        candidates=[p for p in project.iterdir() if p.is_file() and (p.suffix in ['.md','.json','.txt','.ecproj'] or p.name=='CREDITS') and p.name!='artifact-sha256.json']
        for folder in ['web','assets']:
            for path in (project/folder).rglob('*'):
                if not path.is_file() or any(x in path.relative_to(project).parts for x in ['node_modules','dist','.cache','__pycache__']):continue
                if path.suffix in EXTENSIONS or path.name in ['LICENSE','NOTICE','CREDITS']:candidates.append(path)
        if bundle['id']=='lemo':
            episode=project/'episodes/wind-in-the-garden'
            for path in episode.rglob('*'):
                if not path.is_file() or any(x in path.relative_to(episode).parts for x in ['renders','audio','snapshots','.cache','__pycache__']):continue
                if path.suffix in EXTENSIONS or path.name=='CREDITS':candidates.append(path)
        for path in candidates:
            relative=path.relative_to(source).as_posix()
            if relative not in known:unreviewed.append(relative)
    result={'checked_sources':checked,'changed_sources':changed,'missing_sources':missing,'new_unreviewed_sources':unreviewed,'source_projects_unavailable':unavailable,'scope':'Existing original files and newly added root research/web/assets. Original models and repeated render intermediates are excluded explicitly in the coverage record.'}
    if args.output:Path(args.output).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(result,ensure_ascii=False))
    if changed or missing or unreviewed or unavailable:raise SystemExit(1)

if __name__=='__main__':main()
