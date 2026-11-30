#!/usr/bin/env python3
"""Build the problem site (a single self-contained index.html) from this repository.

    python3 site/build.py                 # writes dist/index.html
    python3 site/build.py --out PATH      # writes somewhere else

Inputs
  data/problems.json        every problem: metadata, BOJ stats, short statement
  data/site.json            site-wide settings (owner, BOJ handle, repo, stats date)
  features/<id>/feature.json  optional deep-dive for one problem (tabs, blurb, script)
  <package>/                the problem's Polygon package, read for source listings

Feature tab fragments are plain HTML. These comment directives are expanded:
  <!--@code PATH | NOTE-->   collapsible source of PATH inside the problem's package
  <!--@shapes-->             tree-shape thumbnails listed in tests.json
  <!--@tests-table-->        rows of the test table from tests.json
  <!--@solutions-rows-->     rows of the solution table from solutions.json + judging.json
  <!--@solution-sources-->   collapsible source of every solution in solutions.json
Only the Python standard library is used.
"""
import argparse, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rd(*p):
    return open(os.path.join(ROOT, *p), encoding='utf-8').read()


def rj(*p):
    return json.loads(rd(*p))


def code_block(pkg_dir, path, note=''):
    full = os.path.join(pkg_dir, path)
    if not os.path.isfile(full):
        sys.exit(f'build: missing source {full}')
    body = html.escape(open(full, encoding='utf-8', errors='replace').read().replace('\t', '    '))
    n = body.count('\n') + 1
    title = os.path.basename(path)
    return (f'<details class="code"><summary><span class="fn">{html.escape(title)}</span>'
            f'<span class="ln">{n}줄{(" · " + html.escape(note)) if note else ""}</span></summary>'
            f'<pre>{body}</pre></details>')


TAG_NAME = {'MAIN': '메인', 'OK': '정답', 'REJ': '거절', 'WA': '오답'}


def fail_text(r):
    m = r.get('msg', '')
    if 'violates the range [0, 30]' in m:
        return f'1차 실행에서 $K={m.split("equals to ")[1].split(",")[0]}$'
    if 'x is incorrect' in m:
        return '2차 실행에서 다른 정점을 답함'
    if 'Unexpected end of file' in m:
        return '1차 실행 중 종료(assert)'
    return html.escape(m)


def build_feature(fdir, problem):
    F = json.load(open(os.path.join(fdir, 'feature.json'), encoding='utf-8'))
    pkg_dir = os.path.join(ROOT, F['package']) if F.get('package') else None
    tests = json.load(open(os.path.join(fdir, 'tests.json'), encoding='utf-8')) if os.path.exists(os.path.join(fdir, 'tests.json')) else None
    sols = json.load(open(os.path.join(fdir, 'solutions.json'), encoding='utf-8')) if os.path.exists(os.path.join(fdir, 'solutions.json')) else None
    judging = json.load(open(os.path.join(fdir, 'judging.json'), encoding='utf-8')) if os.path.exists(os.path.join(fdir, 'judging.json')) else None
    handles = (sols or {}).get('handles', {})
    kstrip = []
    sol_rows = []
    if sols and judging:
        ntests = len(judging['tests'])
        for s in sols['solutions']:
            key = 'sol_' + s['file'].rsplit('.', 1)[0]
            au = s['author']
            au_txt = f'{handles[au]} (Polygon {au})' if au in handles else au
            if key in judging['acc']:
                ks, ts = judging['acc'][key]['k'], judging['acc'][key]['t']
                res = f'<span class="pass">{ntests}개 모두 통과</span>'
                kk, tt = str(max(ks)), f'{max(ts):.1f}초'
                kstrip.append({'name': s['file'].rsplit('.', 1)[0], 'k': ks})
            elif key in judging['rej']:
                r = judging['rej'][key]
                res = f'<span class="fail">테스트 {int(r["test"])}</span> {fail_text(r)}'
                kk = tt = '–'
            else:
                res, kk, tt = '채점 기록 없음', '–', '–'
            sol_rows.append(f'<tr><td><b class="mono">{html.escape(s["file"])}</b><div class="sub">{html.escape(au_txt)}</div></td>'
                            f'<td><span class="tag t-{s["tag"]}">{TAG_NAME[s["tag"]]}</span></td><td class="desc">{s["desc"]}</td>'
                            f'<td>{res}</td><td class="num">{kk}</td><td class="num">{tt}</td></tr>')

    def expand(text):
        def one(m):
            d = m.group(1).strip()
            if d.startswith('code '):
                arg = d[5:]
                path, _, note = arg.partition('|')
                return code_block(pkg_dir, path.strip(), note.strip())
            if d == 'shapes':
                return ''.join(f'<figure class="shape"><svg data-shape="{s["id"]}" aria-label="{html.escape(s["label"])} 모양 예시"></svg>'
                               f'<figcaption><b>{html.escape(s["label"])}</b><span>{s["id"]}</span></figcaption></figure>' for s in tests['shapes'])
            if d == 'tests-table':
                return ''.join(f'<tr><td class="num">{g["tests"]}</td><td>{html.escape(g["generator"])}</td><td>{g["desc"]}</td></tr>' for g in tests['groups'])
            if d == 'solutions-rows':
                return ''.join(sol_rows)
            if d == 'solution-sources':
                return ''.join(code_block(pkg_dir, 'solutions/' + s['file'], handles.get(s['author'], s['author'])) for s in sols['solutions'] if s.get('source', True))
            sys.exit(f'build: unknown directive {d!r} in {fdir}')
        return re.sub(r'<!--@(.*?)-->', one, text)

    tabs = []
    for t in F['tabs']:
        if t['id'] == 'statement':
            body = (f'<section><h2>문제</h2><div class="tx">{problem["brief"]}</div></section>'
                    f'<section><h2>제약</h2><div class="tx"><ul class="cons">{"".join("<li>" + c + "</li>" for c in problem["constraints"])}</ul></div></section>')
        else:
            body = expand(open(os.path.join(fdir, t['file']), encoding='utf-8').read())
        tabs.append({'id': t['id'], 'label': t['label'], 'html': body})
    out = {'tabs': tabs, 'feature': {'blurb': F.get('blurb', ''), 'thumb': F.get('thumb')}}
    if kstrip:
        out['kstrip'] = kstrip
        out['tests'] = judging['tests']
    script = open(os.path.join(fdir, F['script']), encoding='utf-8').read() if F.get('script') else ''
    return out, script


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, 'dist', 'index.html'))
    a = ap.parse_args()

    site = rj('data', 'site.json')
    problems = rj('data', 'problems.json')
    by_id = {p['id']: p for p in problems}
    # brief와 constraints는 HTML로 들어가므로, 수식 안의 "<문자"는 태그로 읽혀 뒤가 잘린다
    for p in problems:
        for text in [p.get('brief') or ''] + list(p.get('constraints') or []):
            for m in re.finditer(r'\$[^$]*\$', text):
                if re.search(r'<[A-Za-z/!]', m.group(0)):
                    sys.exit(f'build: problem {p["id"]}: write "<" as "&lt;" in {m.group(0)}')
    # 템플릿이 쓰는 모양으로 펼친다
    flat = []
    for p in problems:
        q = {k: v for k, v in p.items() if k not in ('stats', 'constraints')}
        q.update(p['stats'])
        q['cons'] = p.get('constraints', [])
        flat.append(q)

    extra, scripts = {}, []
    fdir_root = os.path.join(ROOT, 'features')
    for name in sorted(os.listdir(fdir_root)) if os.path.isdir(fdir_root) else []:
        fdir = os.path.join(fdir_root, name)
        if not os.path.isfile(os.path.join(fdir, 'feature.json')):
            continue
        pid = int(json.load(open(os.path.join(fdir, 'feature.json')))['id'])
        if pid not in by_id:
            sys.exit(f'build: feature {name} points to unknown problem {pid}')
        extra[pid], js = build_feature(fdir, by_id[pid])
        scripts.append(js)

    tpl = rd('site', 'template.html')
    esc_json = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
    for key in ('/*DATA*/', '/*EXTRA*/', '/*SITE*/', '/*FEATURE_SCRIPTS*/'):
        if key not in tpl:
            sys.exit(f'build: template is missing {key}')
    html_out = (tpl.replace('/*DATA*/', esc_json(flat))
                   .replace('/*EXTRA*/', esc_json({str(k): v for k, v in extra.items()}))
                   .replace('/*SITE*/', esc_json(site))
                   .replace('/*FEATURE_SCRIPTS*/', '\n'.join(scripts).replace('</script', '<\\/script'))
                   .replace('/*BOJ*/', site['boj'])
                   .replace('/*REPO*/', site['repo'])
                   .replace('/*STATS_AS_OF*/', site['stats_as_of']))
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    open(a.out, 'w', encoding='utf-8').write(html_out)
    print(f'build: {a.out} ({len(html_out):,} bytes, {len(problems)} problems, {len(extra)} feature)')


if __name__ == '__main__':
    main()
