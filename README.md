# 오늘도 한 장

햄스터와 함께 로또 번호를 고르고 구매일 도장을 남기는 웹앱입니다. 브라우저에서 바로 사용할 수 있으며 설치는 선택 사항입니다.

웹 주소: https://gabee89.github.io/one-ticket-a-day/

## 다른 컴퓨터에서 이어서 작업하기

Git과 Node.js 24 이상이 있는 컴퓨터에서 다음을 실행합니다.

```sh
git clone https://github.com/gabee89/one-ticket-a-day.git
cd one-ticket-a-day
npm run dev
```

이미 받아둔 컴퓨터에서는 작업을 시작하기 전에 최신 변경을 가져옵니다.

```sh
git pull --ff-only
```

Codex나 편집기에서는 **이 저장소 폴더 전체를 열어** 수정합니다. HTML 파일 하나만 다른 컴퓨터로 옮길 필요가 없습니다.

수정 후 검사하고 GitHub에 올립니다.

```sh
npm run build
npm run check
git add .
git commit -m "화면 수정"
git push
```

`main`에 올라간 변경은 GitHub Actions가 검사·빌드한 다음 같은 GitHub Pages 주소로 자동 배포합니다. 다른 컴퓨터에서도 다시 `git pull --ff-only`하면 해당 변경을 받을 수 있습니다.

GitHub는 파일을 실시간으로 바꾸는 공유 폴더가 아닙니다. 한 컴퓨터에서 작업을 마치고 push한 뒤 다른 컴퓨터에서 pull하는 방식입니다. 동시에 같은 부분을 수정하면 충돌을 해결해야 할 수 있습니다.

## 파일 구성

업데이트판에는 복이, 소원, 포춘쿠키, 번호 공개 테마, 행운 다이어리와 계절 설정이 추가되었습니다. 새 화면과 동작은 `src/luck.css`, `src/luck.js`에 있습니다. 복이 SVG와 테마 그래픽은 프로젝트용으로 작성했습니다. 소원·메모·쿠키 카드·연출 설정은 이 브라우저에 저장되며, 기존 기록 백업에는 발권 기록과 구매일이 포함됩니다.

- `src/index.html`: 화면 구성
- `src/styles.css`: 글꼴·색상·카드 배치
- `src/app.js`: 번호 추첨·발권 연출·구매일 도장
- `src/pwa.js`: 오프라인 안내·설치 안내·기록 백업과 복원
- `src/app.webmanifest`: 앱 이름·아이콘
- `src/assets/`: 이미지·효과음 관련 이미지·내장 글꼴과 앱 아이콘
- `scripts/sw.template.js`: 오프라인 캐시 규칙
- `scripts/build.cjs`: 배포 파일과 캐시 버전 생성
- `scripts/check.cjs`: 번호 기록·백업·오프라인·프로젝트 경로 검사
- `.github/workflows/pages.yml`: 자동 배포 설정

별도 프레임워크나 npm 의존성이 없는 HTML/CSS/JavaScript 프로젝트입니다. `dist/`는 자동 생성되므로 커밋하지 않습니다.

## 처음 한 번 필요한 GitHub 설정

저장소의 **Settings → Pages → Build and deployment → Source → GitHub Actions**를 선택합니다. 이후 `main`의 변경이나 Actions의 수동 실행으로 배포할 수 있습니다.

## 기록 저장

구매일·별표·추첨 기록은 각 기기의 브라우저에 저장합니다. GitHub에는 앱 코드만 올라가며 개인 기록은 올라가지 않습니다. 기기 간 자동 동기화는 없습니다.

주소가 달라지면 이전 사이트의 로컬 기록이 자동으로 따라오지 않습니다. 기존 앱의 **앱 설치·기록 → 기록 내보내기**에서 백업한 뒤 새 주소의 **기록 가져오기**로 옮길 수 있습니다.

새 배포 후 이전 화면이 보이면 앱의 **앱 설치·기록 → 새 버전으로 업데이트**를 사용합니다. GitHub Pages나 설치형 웹앱도 브라우저·계정·접속 권한에 따른 제한은 받을 수 있습니다.

## 참고

- 실제 복권 구매·결제를 수행하지 않는 번호 생성·기록 앱입니다.
- 내장 글꼴의 라이선스 고지는 `src/index.html`의 원래 고지문에 보관되어 있습니다.
- [GitHub Pages 배포 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
