"use client";

import { cn } from "cn";
import { GlobeIcon } from "lucide-react";
import * as React from "react";
import { getCountry } from "world-codes/countries";
import { getCurrency } from "world-codes/currencies";
import type { CurrencyCode } from "world-codes/type";
import { FieldLabel } from "../ui/field";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";

type CurrencyRadioProps = Omit<
	React.ComponentProps<typeof RadioGroup>,
	"children"
> & {
	currencyCodes: readonly CurrencyCode[];
	className?: string;
};

function CurrencyRadio({
	currencyCodes,
	className,
	...props
}: CurrencyRadioProps) {
	const baseId = React.useId();

	const items = React.useMemo(() => {
		return currencyCodes.flatMap((code) => {
			const currency = getCurrency(code);
			if (!currency) return [];

			const mainCountry = currency.main ? getCountry(currency.main) : undefined;
			return [
				{
					code: currency.code,
					name: currency.name,
					symbol: currency.symbol,
					flag: mainCountry?.flag ?? "",
					countryName: mainCountry?.name ?? "",
				},
			];
		});
	}, [currencyCodes]);

	return (
		<RadioGroup
			className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2", className)}
			{...props}
		>
			{items.map((item) => {
				const id = `${baseId}-${item.code}`;

				return (
					<FieldLabel
						key={id}
						htmlFor={id}
						className="flex cursor-pointer items-center gap-2.5 rounded-brand-sm border border-brand-line-2 bg-brand-paper px-3 py-2.5 font-normal text-brand-ink text-sm transition-colors hover:bg-brand-surface has-data-disabled:cursor-not-allowed has-data-checked:border-brand-primary has-data-checked:bg-brand-primary-soft has-data-disabled:opacity-50"
					>
						<RadioGroupItem id={id} value={item.code} />
						{item.flag ? (
							<span
								role="img"
								aria-label={item.countryName || item.code}
								className="flex size-4 shrink-0 items-center justify-center text-base leading-none"
							>
								{item.flag}
							</span>
						) : (
							<GlobeIcon className="size-4 shrink-0 text-brand-muted" />
						)}
						<span className="font-semibold text-xs">{item.code}</span>
						<span className="flex-1 truncate">{item.name}</span>
						<span className="text-brand-muted">{item.symbol}</span>
					</FieldLabel>
				);
			})}
		</RadioGroup>
	);
}

export type { CurrencyRadioProps };
export { CurrencyRadio };
