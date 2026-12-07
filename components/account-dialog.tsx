import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, LogIn, LogOut, UserRoundPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { passwordMaxLength, passwordMinLength } from "@/lib/account";
import { restaurantName } from "@/lib/brand";
import { formatNumber } from "@/lib/menu";
import type { AccountAction, OrderAccount } from "@/lib/use-checkout";
import { AccountOrders, WelcomeCard } from "./account-orders";

export function AccountDialog({ account, onAction, onBack, onSignedIn, onOrder }: {
  account: OrderAccount | null;
  onAction: (action: AccountAction) => Promise<OrderAccount>;
  onBack?: () => void;
  onSignedIn?: () => void;
  onOrder: (id: string) => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const pending = useRef(false);
  const registering = mode === "register";
  const SubmitIcon = registering ? UserRoundPlus : LogIn;
  const SwitchIcon = registering ? LogIn : UserRoundPlus;

  async function run(action: AccountAction) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const next = await onAction(action);
      if (next.signedIn && onSignedIn) onSignedIn();
      else window.requestAnimationFrame(() => title.current?.focus());
    } catch (issue) {
      setError(issue instanceof TypeError ? "ارتباط با بخش حساب برقرار نشد. دوباره تلاش کن."
        : issue instanceof Error ? issue.message : "دوباره تلاش کن.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run({ kind: mode, username: String(data.get("username")), password: String(data.get("password")) });
  }

  return (
    <>
      <DialogTitle ref={title} className="dialog-heading">
        {(account?.signedIn ? "حساب " : registering ? "ساخت حساب " : "ورود به ") + restaurantName}
      </DialogTitle>
      <DialogDescription className="dialog-description">
        {account?.signedIn
          ? "رسید سفارش‌هات و کد تخفیف حساب رو اینجا ببین."
          : "با حساب کاربری می‌تونی از کدهای تخفیف استفاده کنی. سفارش مهمان هم در دسترسه."}
      </DialogDescription>

      {account?.signedIn ? (
        <div className="account-profile">
          <p>نام کاربری <bdi dir="ltr">{account.username}</bdi></p>
          <Button type="button" variant="outline" disabled={busy} onClick={() => void run({ kind: "logout" })}>
            <LogOut size={18} aria-hidden="true" />
            {busy ? "در حال خروج…" : "خروج از حساب"}
          </Button>
        </div>
      ) : (
        <>
          <form className="account-form" method="post" action={"/api/account/" + mode} onSubmit={submit}>
            <label htmlFor="account-username">نام کاربری</label>
            <input id="account-username" name="username" dir="ltr" autoComplete="username"
              autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={32}
              pattern={"[a-zA-Z0-9][a-zA-Z0-9._\\-]{2,31}"} aria-describedby={registering ? "username-help" : undefined}
              value={username} onChange={(event) => setUsername(event.target.value)} />
            {registering && <p className="account-help" id="username-help">
              ۳ تا ۳۲ نویسه. با حرف یا عدد انگلیسی شروع کن. نقطه، خط تیره و زیرخط هم مجازن.
            </p>}
            <label htmlFor="account-password">گذرواژه</label>
            <input key={mode} id="account-password" name="password" dir="ltr" type="password"
              autoComplete={registering ? "new-password" : "current-password"}
              aria-describedby={registering ? "password-help" : undefined} required
              minLength={passwordMinLength} maxLength={passwordMaxLength} />
            {registering && <p className="account-help" id="password-help">
              از {formatNumber(passwordMinLength)} تا {formatNumber(passwordMaxLength)} نویسه انتخاب کن.
            </p>}
            {error && <p className="account-error" role="alert">{error}</p>}
            <Button type="submit" disabled={busy}>
              <SubmitIcon size={18} aria-hidden="true" />
              {busy ? "در حال بررسی…" : registering ? "ساخت حساب" : "ورود"}
            </Button>
          </form>
          <Button className="account-alternate" type="button" variant="outline" disabled={busy}
            onClick={() => {
              setError("");
              setMode(registering ? "login" : "register");
              window.requestAnimationFrame(() => title.current?.focus());
            }}>
            <SwitchIcon size={17} aria-hidden="true" />
            {registering ? "قبلاً حساب ساختم" : "حساب جدید بساز"}
          </Button>
        </>
      )}
      {account?.signedIn && <div className="account-order-space" key={account.scope}>
        <WelcomeCard />
        <AccountOrders onOrder={onOrder} />
      </div>}
      {account?.signedIn && error && <p className="account-error" role="alert">{error}</p>}
      {onBack && <Button className="account-back" type="button" variant="ghost" onClick={onBack}>
        <ArrowRight size={17} aria-hidden="true" /> بازگشت به سبد
      </Button>}
    </>
  );
}
