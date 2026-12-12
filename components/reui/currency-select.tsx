"use client";

import { cn } from "cn";
import { countries, currencies } from "country-data-list";
import { GlobeIcon } from "lucide-react";
import { useMemo, useState } from "react";
import flags from "react-phone-number-input/flags";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
} from "#/ui/combobox";
import { ScrollArea } from "#/ui/scroll-area";

type CurrencyOption = {
	code: string;
	name: string;
	symbol: string;
	country: string;
	countryName: string;
};

// Currencies shared by several countries have no obvious flag. Pick the one a
// user would expect instead of the first country that happens to list it.
const REPRESENTATIVE_COUNTRIES: Record<string, string> = {
	ANG: "CW",
	AUD: "AU",
	BWP: "BW",
	CHF: "CH",
	DKK: "DK",
	EGP: "EG",
	EUR: "EU",
	GBP: "GB",
	ILS: "IL",
	INR: "IN",
	JOD: "JO",
	MAD: "MA",
	NOK: "NO",
	NZD: "NZ",
	USD: "US",
	XAF: "CM",
	XCD: "AG",
	XOF: "SN",
	XPF: "PF",
	ZAR: "ZA",
};

const COUNTRY_NAMES = new Map(
	countries.all.map((country) => [country.alpha2, country.name]),
);

const COUNTRY_BY_CURRENCY = new Map<string, string>();
for (const country of countries.all) {
	if (!flags[country.alpha2 as keyof typeof flags]) continue;
	for (const code of country.currencies) {
		if (!COUNTRY_BY_CURRENCY.has(code)) {
			COUNTRY_BY_CURRENCY.set(code, country.alpha2);
		}
	}
}
for (const [code, country] of Object.entries(REPRESENTATIVE_COUNTRIES)) {
	COUNTRY_BY_CURRENCY.set(code, country);
}

// Only currencies still used by a country are listed: the package also carries
// withdrawn and special ISO codes (HRK, XAU, XXX, ...) that no picker needs.
const CURRENCIES: CurrencyOption[] = currencies.all
	.flatMap((currency) => {
		const country = COUNTRY_BY_CURRENCY.get(currency.code);
		const countryName = country ? COUNTRY_NAMES.get(country) : undefined;

		if (!country || !countryName) return [];

		return [
			{
				code: currency.code,
				name: currency.name,
				symbol: currency.symbol ?? currency.code,
				country,
				countryName,
			},
		];
	})
	.sort((a, b) => a.code.localeCompare(b.code));

function matchesCurrency(currency: CurrencyOption, query: string) {
	const haystack =
		`${currency.code} ${currency.name} ${currency.symbol} ${currency.countryName}`.toLowerCase();
	return haystack.includes(query);
}

type CurrencySelectProps = {
	value?: string | null;
	onChange?: (currencyCode: string, countryCode: string) => void;
	options?: readonly string[];
	placeholder?: string;
	searchPlaceholder?: string;
	emptyMessage?: string;
	disabled?: boolean;
	id?: string;
	className?: string;
	popupClassName?: string;
	scrollAreaClassName?: string;
	"aria-invalid"?: boolean;
};

function CurrencySelect({
	value,
	onChange,
	options,
	placeholder = "Select a currency",
	searchPlaceholder = "e.g. Rupee",
	emptyMessage = "No currency found.",
	disabled,
	id,
	className,
	popupClassName,
	scrollAreaClassName,
	"aria-invalid": ariaInvalid,
}: CurrencySelectProps) {
	const [searchValue, setSearchValue] = useState("");

	const allowedCurrencies = useMemo(() => {
		if (!options) return CURRENCIES;

		const allowed = new Set(options);
		return CURRENCIES.filter((currency) => allowed.has(currency.code));
	}, [options]);

	const selectedCurrency =
		CURRENCIES.find((currency) => currency.code === value) ?? null;

	const filteredCurrencies = useMemo(() => {
		const query = searchValue.trim().toLowerCase();
		if (!query) return allowedCurrencies;

		return allowedCurrencies.filter((currency) =>
			matchesCurrency(currency, query),
		);
	}, [allowedCurrencies, searchValue]);

	const items = filteredCurrencies.map((currency) => ({
		value: currency.code,
		label: currency.name,
	}));

	return (
		<Combobox
			items={items}
			filter={null}
			value={value ?? null}
			onValueChange={(next: string | null) => {
				if (!next) return;
				onChange?.(next, COUNTRY_BY_CURRENCY.get(next) ?? "");
			}}
		>
			<ComboboxTrigger
				id={id}
				disabled={disabled}
				aria-invalid={ariaInvalid}
				className={cn(
					"flex h-10 w-full items-center gap-2 rounded-base border-2 border-border bg-secondary-background px-2.5 text-left font-base text-foreground text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-500",
					className,
				)}
			>
				{selectedCurrency ? (
					<>
						<CurrencyFlag
							country={selectedCurrency.country}
							name={selectedCurrency.countryName}
						/>
						<span className="font-heading text-xs">
							{selectedCurrency.code}
						</span>
						<span className="flex-1 truncate">{selectedCurrency.name}</span>
						<span className="text-foreground/60">
							{selectedCurrency.symbol}
						</span>
					</>
				) : (
					<span className="flex-1 text-foreground/50">{placeholder}</span>
				)}
			</ComboboxTrigger>
			<ComboboxContent className={popupClassName}>
				<ComboboxInput
					className="!m-0 !rounded-none !border-none !bg-transparent !p-0 !ring-0 outline-none"
					placeholder={searchPlaceholder}
					value={searchValue}
					onChange={(event) => setSearchValue(event.target.value)}
					showTrigger={false}
				/>
				<ComboboxEmpty className="px-4 py-2.5">{emptyMessage}</ComboboxEmpty>
				{/* The rows scroll inside the list's own max height, its per-style
            padding moved inside, so the last currency can be reached; the list
            itself must not scroll too. Not rendered while nothing matches: an
            emptied scroll area kept its old thumb below the popup. */}
				<ComboboxList className="p-0">
					{filteredCurrencies.length > 0 && (
						<div className="relative flex max-h-[inherit]">
							<div className="flex max-h-[inherit] w-full scroll-pt-2 scroll-pb-2 flex-col overscroll-contain p-1">
								<ScrollArea
									className={cn(
										"size-full min-h-0 **:data-[slot=scroll-area-scrollbar]:m-0 [&_[data-slot=scroll-area-viewport]]:h-full [&_[data-slot=scroll-area-viewport]]:overscroll-contain",
										scrollAreaClassName,
									)}
								>
									{filteredCurrencies.map((currency) => (
										<ComboboxItem
											key={currency.code}
											value={currency.code}
											className="gap-2"
										>
											<CurrencyFlag
												country={currency.country}
												name={currency.countryName}
											/>
											<span className="w-9 font-heading text-xs">
												{currency.code}
											</span>
											<span className="flex-1 truncate text-sm">
												{currency.name}
											</span>
											<span className="text-foreground/60 text-sm">
												{currency.symbol}
											</span>
										</ComboboxItem>
									))}
								</ScrollArea>
							</div>
						</div>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}

function CurrencyFlag({ country, name }: { country: string; name: string }) {
	const Flag = flags[country as keyof typeof flags];

	return (
		<span className="flex h-4 w-4 shrink-0 items-center justify-center [&_svg:not([class*='size-'])]:size-full! [&_svg:not([class*='size-'])]:rounded-[5px]">
			{Flag ? (
				<Flag title={name} />
			) : (
				<GlobeIcon className="size-4 opacity-60" />
			)}
		</span>
	);
}

export { CurrencySelect };
