import { isDark, readableOn } from "@/lib/generators/backdrop";
import { isTrue, num } from "@/lib/generators/values";
import type { Widget } from "@/lib/types";

/** Whether a checkbox, radio button or switch starts out on. */
export const isOn = ({ props }: Widget) => isTrue(props.checked) || isTrue(props.value);

/** Where the value lies between the lowest and highest one, from 0 to 1. */
export function fractionOf({ props }: Widget): number {
	const p = props as Record<string, unknown>;
	const min = num([p.minValue, p.min, p.from], 0);
	const max = num([p.maxValue, p.max, p.to, p.maximum, p.range], 100);
	const value = num([p.value], min);
	return max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
}

export const isVertical = ({ props }: Widget) => /^v|VERTICAL/i.test(String(props.orient ?? props.orientation ?? props.style));

/** The text color to show on a background: the chosen one, unless it can't be told from it. */
export function textOn(background: string, chosen: unknown): string {
	const color = String(chosen ?? "");
	const isHex = [background, color].every((c) => /^#[0-9a-f]{6}$/i.test(c));
	return isHex && isDark(background) !== isDark(color) ? color : readableOn(background);
}

export interface PreviewProps {
	widget: Widget;
	commonStyle: React.CSSProperties;
}
