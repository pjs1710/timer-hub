import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Windows에서 실행이 막힐 때",
  description: "직접 만든 앱을 내려받았을 때 뜨는 Windows·브라우저 경고와 실행 방법을 안내합니다.",
};

const stepItem = "pl-1";
const h2 = "text-lg font-semibold tracking-tight";

/** SmartScreen·브라우저 다운로드 경고 안내 (CLAUDE.md §5-3) */
export default function WindowsWarningPage() {
  return (
    <article className="container-page max-w-2xl pt-6 sm:pt-10">
      <Link
        href="/#projects"
        className="-ml-2 inline-flex h-touch items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground transition-colors duration-fast hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        목록으로
      </Link>

      <div className="mt-4 flex items-start gap-3">
        <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <ShieldAlert className="size-5" aria-hidden />
        </span>
        <h1 data-pile className="text-2xl font-bold tracking-tight sm:text-3xl">
          Windows에서 실행이 막힐 때
        </h1>
      </div>

      <p className="mt-4 leading-relaxed text-muted-foreground">
        여기서 받는 앱은 개인이 만든 프로그램이라 유료 코드 서명 인증서가 없어요. 그래서 Windows와 브라우저가
        &ldquo;처음 보는 프로그램&rdquo;으로 보고 경고를 띄웁니다. 파일에 문제가 있다는 뜻은 아니에요.
      </p>

      <section aria-labelledby="ww-smartscreen" className="mt-10">
        <h2 id="ww-smartscreen" className={h2}>
          1. &ldquo;Windows의 PC 보호&rdquo; 창이 뜰 때
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted-foreground marker:font-semibold marker:text-foreground">
          <li className={stepItem}>
            파란 창 안의 <strong className="text-foreground">추가 정보</strong>를 누릅니다.
          </li>
          <li className={stepItem}>
            아래에 생기는 <strong className="text-foreground">실행</strong> 버튼을 누릅니다.
          </li>
        </ol>
      </section>

      <section aria-labelledby="ww-browser" className="mt-10">
        <h2 id="ww-browser" className={h2}>
          2. 브라우저가 다운로드를 막을 때
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
          <li className={stepItem}>
            <strong className="text-foreground">Edge</strong>: 다운로드 목록에서 파일 옆 <strong className="text-foreground">⋯</strong>{" "}
            → <strong className="text-foreground">유지</strong> → <strong className="text-foreground">자세히 표시</strong> →{" "}
            <strong className="text-foreground">그래도 유지</strong>
          </li>
          <li className={stepItem}>
            <strong className="text-foreground">Chrome</strong>: 다운로드 목록에서{" "}
            <strong className="text-foreground">유지</strong> 또는 <strong className="text-foreground">다운로드</strong>를
            누릅니다.
          </li>
          <li className={stepItem}>
            인스타그램·카카오톡 안에서 열었다면 다운로드가 아예 안 될 수 있어요. 오른쪽 위{" "}
            <strong className="text-foreground">⋯</strong> 메뉴에서 <strong className="text-foreground">브라우저로 열기</strong>를
            선택한 뒤 다시 받아 주세요.
          </li>
        </ul>
      </section>

      <section aria-labelledby="ww-verify" className="mt-10">
        <h2 id="ww-verify" className={h2}>
          3. 받은 파일이 맞는지 확인하기 (선택)
        </h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          각 프로젝트 상세 화면에 적힌 SHA-256 값과 비교하면, 파일이 중간에 바뀌지 않았는지 확인할 수 있어요.
          파일이 있는 폴더에서 PowerShell을 열고 아래 명령을 실행하세요.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-xl border border-border bg-muted px-4 py-3 font-mono text-sm">
          <code>Get-FileHash .\파일이름.exe</code>
        </pre>
      </section>

      <section aria-labelledby="ww-stop" className="mt-10 rounded-2xl border border-border bg-card p-5">
        <h2 id="ww-stop" className="font-semibold">
          이럴 때는 실행하지 마세요
        </h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>이 사이트나 GitHub Releases가 아닌 다른 곳에서 받은 파일</li>
          <li>SHA-256 값이 상세 화면과 다른 파일</li>
          <li>백신이 특정 악성코드 이름을 표시하며 차단한 파일</li>
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">
          이상한 점이 있으면{" "}
          <a
            href={siteConfig.instagram.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline underline-offset-4"
          >
            인스타그램 DM
          </a>
          이나{" "}
          <a href={`mailto:${siteConfig.emails[0]}`} className="font-medium text-primary underline underline-offset-4">
            이메일
          </a>
          로 알려 주세요.
        </p>
      </section>
    </article>
  );
}
