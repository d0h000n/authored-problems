# authored-problems

Algorithm problems I've authored, packaged with Polygon for use across online judges.

## Table of Contents
 
- [About](#about)
- [Website](#website)
- [Difficulty Levels](#difficulty-levels)
- [Problem List](#problem-list)
- [Usage Policy](#usage-policy)
- [License](#license)
- [Contributing](#contributing)
- [Author](#author)

## About

This repository hosts a collection of competitive programming problems authored by **Dohoon Kim (김도훈)**. Each problem is provided as a [Polygon](https://polygon.codeforces.com/) package, which includes statements, test data, validators, checkers, and reference solutions — ready to be imported into Polygon-compatible online judges (Codeforces Gym, QOJ, Universal Cup, DOMjudge, etc.).

## Website

The problem site — a short statement for every problem, a timeline, and in-depth pages with solution visualizations — is built from this repository.

- Live: <https://d0h000n.github.io/authored-problems/> (published by GitHub Actions on every push to `main`)
- Build locally: `python3 site/build.py` → `dist/index.html` (Python standard library only)

| Path | What it holds |
|---|---|
| `data/problems.json` | Every problem: title, solved.ac tier, contest, authors, reviewers, limits, BOJ stats, and the short statement shown on the site |
| `data/site.json` | Site-wide settings: owner, BOJ handle, repository, date of the stats |
| `features/<problem-id>/` | Optional in-depth page for one problem: `feature.json` lists the tabs, each tab is an HTML fragment, and `tests.json` / `solutions.json` / `judging.json` feed its tables |
| `site/template.html`, `site/build.py` | Page template and the build script |

To add an in-depth page, create `features/<problem-id>/feature.json` pointing at the problem's package folder and list its tabs; it then appears in the "자세히 정리한 문제" section automatically. Tab fragments can pull source files from the package with `<!--@code PATH-->`.

The `shuffled-tree` package ships without its generated tests; they can be regenerated from the generators listed in its `problem.xml`.

## Difficulty Levels

- 🔵 **Easy** — Straightforward problems requiring a single key idea
- 🟡 **Medium** — Problems requiring solid algorithmic background
- 🔴 **Hard** — Challenging problems requiring deep thought and synthesis

## Problem List

| Title | Difficulty | Original Contest | Online Judges | Package |
|---|---|---|---|---|
| 슬라이딩 퍼즐 마스터 | 🔴 **Hard** | 2023 신촌지역 대학생 프로그래밍 대회 동아리 연합 겨울 대회 (SUAPC 2023 Winter) E번 | [BOJ 27526](https://www.acmicpc.net/problem/27526) | [puzzle](./puzzle) |
| Sieve Game | 🔵 **Easy** | - 2023 KAIST 13th ICPC Mock Competition B번 <br> - Petrozavodsk Programming Camp Summer 2024 Day 2: K-ontest B번 | [BOJ 30293](https://www.acmicpc.net/problem/30293) |
| 고양이 리그 | 🔵 **Easy** | 2023 제1회 춘배컵 N번 | [BOJ 30415](https://www.acmicpc.net/problem/30415) |
| 신촌방위본부: 지하 벙커의 비밀 | 🔴 **Hard** | 2024 신촌지역 대학생 프로그래밍 대회 동아리 연합 겨울 대회 (SUAPC 2024 Winter) K번 | [BOJ 31426](https://www.acmicpc.net/problem/31426) | [shuffled-tree](./shuffled-tree) |
| 지워진 ETT | 🟡 **Medium** | 2024 신촌지역 대학생 프로그래밍 동아리 연합 여름 대회 (SUAPC 2024 Summer) G번 | [BOJ 32164](https://www.acmicpc.net/problem/32164) |
| 트리 장인 | 🔵 **Easy** | 2024 한양대학교 · 세종대학교 연합 프로그래밍 대회 (HSPC) Intermediate H번 | [BOJ 32340](https://www.acmicpc.net/problem/32340) | [make-tree](./make-tree) |
| Simple Tree Decomposition Problem | 🔴 **Hard** | 2024 KAIST 14th ICPC Mock Competition L번 | [BOJ 32472](https://www.acmicpc.net/problem/32472) |
| 수열의 합 | 🔴 **Hard** | 제6회 고려대학교 MatKor Cup: 2025 Winter L번 | [BOJ 33483](https://www.acmicpc.net/problem/33483) |
| 월향 방탈출 | 🟡 **Medium** | 월간 향유회 2025. 07. D번 | [BOJ 34102](https://www.acmicpc.net/problem/34102) |
| 그래프 리뷰 유튜버 | 🔵 **Easy** | 2025 숭고한 연합 알고리즘 경진대회 Div. 1 A번 | [BOJ 34220](https://www.acmicpc.net/problem/34220) |

## Related Repositories
 
Problems I authored or co-authored for the **Songdo High School Codemaster** contest series — a programming contest for middle and high school students that I organize and direct — are archived separately at [**codemaster-contests**](https://github.com/d0h000n/codemaster-contests).
## Usage Policy

These problems are made publicly available for educational use, practice, and reuse on online judges, **subject to the following conditions**:

1. **Notify the author before reuse.** If you intend to host any of these problems on an online judge or use them in a contest, please reach out to me beforehand. This is so I can keep the list above up to date and coordinate with other organizers.
2. **Credit the author and original contest.** Any reuse must clearly attribute the problem to **Dohoon Kim (김도훈)** — along with any listed co-authors — and cite the original contest in the table above.
3. **No modifications.** The problems must be used as-is. Translation into other languages is permitted, but altering the problem statement, constraints, test data, or intended solution is not allowed.

For any inquiries, please open an issue in this repository or contact me directly.

## License

- **Problem statements, test data, and reference solutions** in this repository are released under [_TBD_ — choose one, e.g., CC BY-NC-ND 4.0] for the content, and [MIT / Apache 2.0] for any auxiliary code (scripts, build tools).
- See [LICENSE](LICENSE) for full terms.

## Contributing

Bug reports, typo fixes, and suggestions are welcome — please open an issue or pull request. Note that **changes to problem semantics (statements, constraints, test data) will not be accepted** in line with the no-modification policy above.

## Author

**Dohoon Kim (김도훈)**

- BOJ: [dohoon](https://acmicpc.net/profile/dohoon)
- Codeforces: [go_onin](https://codeforces.com/profile/go_onin)

For any inquiries, please [open an issue](../../issues).
