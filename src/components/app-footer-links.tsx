import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { GithubMark, GITHUB_REPO_URL } from "@/components/github-link";
import { THREADS_HANDLE, THREADS_URL, ThreadsMark, X_HANDLE, X_URL } from "@/components/social-links";

/** App-shell footer: About, the two legal pages and the three official profiles. Public home variants keep their separate footer. */
export function AppFooterLinks() {
  const { lang, t } = useI18n();
  const link = "inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline";
  return (
    <nav className="mt-3 flex flex-wrap gap-x-5 text-primary">
      <Link to={lang === "en" ? "/en/about" : "/about"} className={link}>
        {t("Sobre Bóveda Market")}
      </Link>
      <Link to={lang === "en" ? "/en/terms" : "/terminos"} className={link}>
        {t("Términos y condiciones")}
      </Link>
      <Link to={lang === "en" ? "/en/privacy" : "/privacidad"} className={link}>
        {t("Política de privacidad")}
      </Link>
      <a href={THREADS_URL} target="_blank" rel="noopener noreferrer" className={link}>
        <ThreadsMark size={15} />
        Threads {THREADS_HANDLE}
      </a>
      <a href={X_URL} target="_blank" rel="noopener noreferrer" className={link}>
        <span aria-hidden className="font-bold">𝕏</span>
        X {X_HANDLE}
      </a>
      <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer" className={link}>
        <GithubMark size={15} />
        GitHub
      </a>
    </nav>
  );
}
