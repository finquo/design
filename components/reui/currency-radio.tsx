"use client";

import { cn } from "cn";
import { GlobeIcon } from "lucide-react";
import * as React from "react";
import { getCountry } from "world-codes/countries";
import { getCurrency } from "world-codes/currencies";
import type { CurrencyCode } from "world-codes/type";
import { FieldLabel } from "#/ui/field";
import { RadioGroup, RadioGroupItem } from "#/ui/radio-group";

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
						className="flex cursor-pointer items-center gap-2.5 rounded-base border-2 border-border bg-secondary-background px-3 py-2.5 font-base text-foreground text-sm transition-colors has-data-disabled:cursor-not-allowed has-data-checked:border-black has-data-checked:bg-main/15 has-data-disabled:opacity-50"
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
							<GlobeIcon className="size-4 shrink-0 opacity-60" />
						)}
						<span className="font-heading text-xs">{item.code}</span>
						<span className="flex-1 truncate">{item.name}</span>
						<span className="text-foreground/60">{item.symbol}</span>
					</FieldLabel>
				);
			})}
		</RadioGroup>
	);
}

export type { CurrencyRadioProps };
export { CurrencyRadio };
