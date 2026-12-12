"use client";

import { cn } from "cn";
import { countries, currencies } from "country-data-list";
import { GlobeIcon } from "lucide-react";
import * as React from "react";
import flags from "react-phone-number-input/flags";
import { FieldLabel } from "#/ui/field";
import { RadioGroup, RadioGroupItem } from "#/ui/radio-group";

type CurrencyRadioProps = Omit<
	React.ComponentProps<typeof RadioGroup>,
	"children"
> & {
	countryCodes: readonly string[];
	className?: string;
};

const COUNTRY_BY_ALPHA2 = new Map(
	countries.all.map((country) => [country.alpha2, country]),
);

const CURRENCY_BY_CODE = new Map(
	currencies.all.map((currency) => [currency.code, currency]),
);

function CurrencyRadio({
	countryCodes,
	className,
	...props
}: CurrencyRadioProps) {
	const baseId = React.useId();

	const items = React.useMemo(() => {
		return countryCodes.flatMap((alpha2) => {
			const code = alpha2.toUpperCase();
			const country = COUNTRY_BY_ALPHA2.get(code);
			const currencyCode = country?.currencies[0];
			const currency = currencyCode
				? CURRENCY_BY_CODE.get(currencyCode)
				: undefined;

			if (!country || !currencyCode || !currency) return [];

			return [
				{
					country: country.alpha2,
					countryName: country.name,
					code: currency.code,
					name: currency.name,
					symbol: currency.symbol ?? currency.code,
				},
			];
		});
	}, [countryCodes]);

	return (
		<RadioGroup
			className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2", className)}
			{...props}
		>
			{items.map((item) => {
				const id = `${baseId}-${item.country}-${item.code}`;
				const Flag = flags[item.country as keyof typeof flags];

				return (
					<FieldLabel
						key={id}
						htmlFor={id}
						className="flex cursor-pointer items-center gap-2.5 rounded-base border-2 border-border bg-secondary-background px-3 py-2.5 font-base text-foreground text-sm transition-colors has-data-disabled:cursor-not-allowed has-data-checked:border-black has-data-checked:bg-main/15 has-data-disabled:opacity-50"
					>
						<RadioGroupItem id={id} value={item.code} />
						<span className="flex size-4 shrink-0 items-center justify-center [&_svg:not([class*='size-'])]:size-full! [&_svg:not([class*='size-'])]:rounded-[5px]">
							{Flag ? (
								<Flag title={item.countryName} />
							) : (
								<GlobeIcon className="size-4 opacity-60" />
							)}
						</span>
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
