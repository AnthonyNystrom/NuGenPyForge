"use client";

import React, { useState } from "react";

interface NumberFieldProps
	extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "min" | "max"> {
	value: number;
	onCommit: (value: number) => void;
	min?: number;
	max?: number;
}

/**
 * Number input that can be cleared and retyped. Values inside the range apply
 * as you type; anything else is only corrected when you leave the field, so
 * "2" on the way to "200" is not snapped to the minimum.
 */
export function NumberField({ value, onCommit, min = -Infinity, max = Infinity, ...rest }: NumberFieldProps) {
	const [draft, setDraft] = useState<string | null>(null);
	const [shown, setShown] = useState(value);

	const parse = (text: string) => (text.trim() === "" ? NaN : Number(text));

	// Changed from elsewhere (undo, dragging, another widget): what was typed no longer applies.
	if (value !== shown) {
		setShown(value);
		if (draft !== null && parse(draft) !== value) setDraft(null);
	}

	const finish = () => {
		if (draft === null) return;
		const parsed = parse(draft);
		if (Number.isFinite(parsed)) {
			const clamped = Math.min(max, Math.max(min, parsed));
			if (clamped !== value) onCommit(clamped);
		}
		setDraft(null);
	};

	return (
		<input
			{...rest}
			type="number"
			min={Number.isFinite(min) ? min : undefined}
			max={Number.isFinite(max) ? max : undefined}
			value={draft ?? value ?? ""}
			onChange={(e) => {
				setDraft(e.target.value);
				const parsed = parse(e.target.value);
				if (Number.isFinite(parsed) && parsed >= min && parsed <= max && parsed !== value) onCommit(parsed);
			}}
			onBlur={finish}
			onKeyDown={(e) => {
				if (e.key === "Enter") finish();
			}}
		/>
	);
}
