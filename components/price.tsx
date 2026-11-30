import { formatNumber } from "@/lib/menu";
import { cn } from "@/lib/utils";

export function Price({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("price", className)}>
      <bdi>{formatNumber(value)}</bdi>
      <span>تومان</span>
    </span>
  );
}
