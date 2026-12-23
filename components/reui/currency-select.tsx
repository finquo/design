"use client";

import { cn } from "cn";
import { GlobeIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { getCountry } from "world-codes/countries";
import {
	currencies,
	getCurrency,
	searchCurrencies,
} from "world-codes/currencies";
import type { CurrencyCode } from "world-codes/type";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
} from "#/ui/combobox";

type CurrencyOption = {
	code: CurrencyCode;
	name: string;
	symbol: string;
	country: string;
	countryName: string;
	flag: string;
};

const CURRENCIES: CurrencyOption[] = currencies
	.flatMap((currency) => {
		if (currency.type !== "fiat") return [];
		const mainCountry = currency.main ? getCountry(currency.main) : undefined;
		return [
			{
				code: currency.code,
				name: currency.name,
				symbol: currency.symbol,
				country: mainCountry?.code ?? "",
				countryName: mainCountry?.name ?? "",
				flag: mainCountry?.flag ?? "",
			},
		];
	})
	.sort((a, b) => a.code.localeCompare(b.code));

const CURRENCY_BY_CODE = new Map(CURRENCIES.map((c) => [c.code, c]));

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

	const selectedCurrency = value
		? (CURRENCY_BY_CODE.get(value as CurrencyCode) ?? null)
		: null;

	const filteredCurrencies = useMemo(() => {
		const query = searchValue.trim();
		if (!query) return allowedCurrencies;

		const allowedCodes = new Set(allowedCurrencies.map((c) => c.code));
		const matched = searchCurrencies(query).flatMap((currency) => {
			if (!allowedCodes.has(currency.code)) return [];
			const opt = CURRENCY_BY_CODE.get(currency.code);
			return opt ? [opt] : [];
		});

		const lower = query.toLowerCase();
		const byCountry = allowedCurrencies.filter(
			(c) =>
				c.countryName.toLowerCase().includes(lower) &&
				!matched.some((m) => m.code === c.code),
		);

		return [...matched, ...byCountry];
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
				onChange?.(next, getCurrency(next)?.main ?? "");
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
							flag={selectedCurrency.flag}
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
					placeholder={searchPlaceholder}
					value={searchValue}
					onValueChange={setSearchValue}
				/>
				<ComboboxList className={scrollAreaClassName}>
					<ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
					{filteredCurrencies.map((currency) => (
						<ComboboxItem
							key={currency.code}
							value={currency.code}
							className="gap-2"
						>
							<CurrencyFlag flag={currency.flag} name={currency.countryName} />
							<span className="w-9 font-heading text-xs">{currency.code}</span>
							<span className="flex-1 truncate text-sm">{currency.name}</span>
							<span className="text-foreground/60 text-sm">
								{currency.symbol}
							</span>
						</ComboboxItem>
					))}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}

function CurrencyFlag({ flag, name }: { flag: string; name: string }) {
	if (!flag) {
		return <GlobeIcon className="size-4 shrink-0 opacity-60" />;
	}
	return (
		<span
			role="img"
			aria-label={name || "Flag"}
			className="flex size-4 shrink-0 items-center justify-center text-base leading-none"
		>
			{flag}
		</span>
	);
}

export { CurrencySelect };
