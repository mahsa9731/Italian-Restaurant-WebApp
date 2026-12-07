import { BookOpen, Compass, ReceiptText, Search, ShoppingBag, SlidersHorizontal, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { brandLogo, restaurantName } from "@/lib/brand";
import { formatNumber } from "@/lib/menu";

type NavigationActions = {
  cartCount: number;
  onTracking: (opener: HTMLElement) => void;
  onCart: (opener: HTMLElement) => void;
};

export function MenuHeader({
  username,
  onSearch,
  onAccount,
}: {
  username: string | null;
  onSearch: (opener: HTMLElement) => void;
  onAccount: (opener: HTMLElement) => void;
}) {
  return (
    <header className="site-header">
      <div className="frame header-content">
        <a className="brand" href="#menu" aria-label={restaurantName + "، منوی رستوران"}>
          <span className="brand-emblem" aria-hidden="true">
            <img src={brandLogo.src} width={brandLogo.width} height={brandLogo.height} alt="" />
          </span>
          <span className="brand-wordmark" aria-hidden="true">
            <img src={brandLogo.src} width={brandLogo.width} height={brandLogo.height} alt="" />
          </span>
        </a>
        <div className="header-actions">
          <Button
            type="button"
            variant="outline"
            className="search-trigger"
            aria-haspopup="dialog"
            aria-label="جست‌وجوی منو"
            onClick={(event) => onSearch(event.currentTarget)}
          >
            <Search size={19} aria-hidden="true" />
            <span className="search-trigger-label">جست‌وجوی منو</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="account-trigger"
            data-signed-in={Boolean(username)}
            aria-haspopup="dialog"
            aria-label={username ? "چاو، " + username + " · حساب کاربری" : "حساب کاربری"}
            onClick={(event) => onAccount(event.currentTarget)}
          >
            <UserRound size={18} aria-hidden="true" />
            <span className="account-trigger-label">{username ? <>چاو، <bdi>{username}</bdi></> : "حساب کاربری"}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function MenuShortcuts({
  cartCount,
  onTracking,
  onCart,
  canCustomize,
  storyLabel,
  onStory,
  onCustomize,
}: NavigationActions & {
  canCustomize: boolean;
  storyLabel: string;
  onStory: (opener: HTMLElement) => void;
  onCustomize: (opener: HTMLElement) => void;
}) {
  return (
    <nav id="menu-shortcuts" tabIndex={-1} className="menu-shortcuts" data-customizable={canCustomize} aria-label="میان‌برهای منو">
      <a href="#italy" className="shortcut">
        <Compass size={20} aria-hidden="true" />
        <span>ایتالیا رو بگرد</span>
      </a>
      <button type="button" className="shortcut" aria-haspopup="dialog" onClick={(event) => onTracking(event.currentTarget)}>
        <ReceiptText size={20} aria-hidden="true" />
        <span>پیگیری سفارش</span>
      </button>
      <button type="button" className="shortcut" aria-haspopup="dialog" onClick={(event) => onStory(event.currentTarget)}>
        <BookOpen size={20} aria-hidden="true" />
        <span>{storyLabel}</span>
      </button>
      {canCustomize && (
        <button type="button" className="shortcut" aria-haspopup="dialog" onClick={(event) => onCustomize(event.currentTarget)}>
          <SlidersHorizontal size={20} aria-hidden="true" />
          <span>شخصی‌سازی</span>
        </button>
      )}
      <button
        type="button"
        className="shortcut"
        aria-haspopup="dialog"
        aria-label={"سبد سفارش، " + formatNumber(cartCount) + " آیتم"}
        onClick={(event) => onCart(event.currentTarget)}
      >
        <span className="shortcut-icon" aria-hidden="true">
          <ShoppingBag size={20} />
          {cartCount > 0 && <span className="shortcut-count">{formatNumber(cartCount)}</span>}
        </span>
        <span>سبد سفارش</span>
      </button>
    </nav>
  );
}
