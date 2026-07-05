"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { QUOTES } from "@/lib/quotes";

const QUOTE_SECONDS = 12;

const DEMO_HINT =
  "Демо-доступ — Администратор: owner@gofit.ua / gofit2026 · Менеджер: kate@gofit.ua / manager14 · SMM: smm@gofit.ua / smm2026 · Швея: oksana@gofit.ua / shveya14 · Закройщик: kroy@gofit.ua / kroy14";

export function LoginForm() {
  const router = useRouter();
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setQuoteIndex((i) => (i + 1) % QUOTES.length);
    }, QUOTE_SECONDS * 1000);
    return () => clearInterval(id);
  }, []);

  const quote = QUOTES[quoteIndex];

  async function doLogin() {
    setPending(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setPending(false);
    if (res?.error) {
      setError("Неверная почта или пароль");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-wrap font-sans bg-paper">
      <div className="flex-[1.2] min-w-[320px] bg-ink text-paper p-14 flex flex-col justify-between min-h-screen relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(900px 600px at 85% 110%, rgba(194,71,46,0.22) 0%, rgba(194,71,46,0) 60%)",
          }}
        />
        <Image
          src="/brand/gofit-logo.png"
          alt="GoFit Women"
          width={160}
          height={96}
          style={{ width: "auto", height: 96 }}
          className="self-start invert opacity-90 relative"
        />
        <div className="relative max-w-[560px]">
          <div className="text-[11px] tracking-[0.34em] uppercase text-accent mb-6.5">
            Мудрость дня
          </div>
          <div key={quoteIndex} className="font-quote italic text-[42px] leading-[1.25] animate-fade-in">
            {quote.text}
          </div>
          <div className="mt-6.5 flex items-center gap-3.5">
            <span className="w-11 h-px bg-accent" />
            <span className="text-xs tracking-[0.22em] uppercase text-faint">{quote.author}</span>
          </div>
        </div>
        <div className="relative text-[11px] tracking-[0.24em] uppercase text-[#70706a]">
          GoFit Women · внутренняя система
        </div>
      </div>
      <div className="flex-1 min-w-[320px] flex items-center justify-center p-12">
        <div className="w-[360px] max-w-full animate-fade-up">
          <div className="font-sans font-extrabold text-3xl text-ink">Вход</div>
          <div className="mt-2.5 text-[13px] text-muted leading-relaxed">
            Рабочее пространство бренда GoFit. Войдите по рабочей почте — система сама определит
            вашу роль.
          </div>
          <input
            type="email"
            placeholder="Рабочая почта"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-9 w-full px-0.5 py-3.5 border-0 border-b border-border-strong bg-transparent font-sans text-base text-ink outline-none"
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && doLogin()}
            className="mt-5 w-full px-0.5 py-3.5 border-0 border-b border-border-strong bg-transparent font-sans text-base text-ink outline-none"
          />
          {error && <div className="mt-3.5 text-xs font-bold text-danger">{error}</div>}
          <button
            onClick={doLogin}
            disabled={pending}
            className="mt-8 w-full border-0 cursor-pointer rounded-[10px] py-[17px] bg-ink text-paper font-sans text-xs tracking-[0.26em] uppercase font-bold transition-colors hover:bg-accent disabled:opacity-60"
          >
            {pending ? "Входим…" : "Войти в систему"}
          </button>
          <div className="mt-4 text-[11px] text-inactive text-center leading-relaxed">{DEMO_HINT}</div>
        </div>
      </div>
    </div>
  );
}
