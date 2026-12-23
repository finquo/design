"use client";

import { cn } from "cn";
import { PlusIcon, XIcon } from "lucide-react";
import * as React from "react";
import { countries, getCountry, searchCountries } from "world-codes/countries";
import {
	currencies,
	getCurrency,
	searchCurrencies,
} from "world-codes/currencies";
import { getLocale, locales, searchLocales } from "world-codes/locales";
import type {
	Country,
	CountryCode,
	Currency,
	CurrencyCode,
	Locale,
	LocaleCode,
} from "world-codes/type";
import { Badge } from "#/ui/badge";
import { Button } from "#/ui/button";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
} from "#/ui/combobox";

const SEARCH_LIMIT = 60;
const FIAT_CURRENCIES = currencies.filter((c) => c.type === "fiat");

function mergeSelected<T extends { code: string }>(
	results: T[],
	selected: readonly string[],
	resolve: (code: string) => T | undefined,
): T[] {
	const seen = new Set(results.map((item) => item.code));
	const extras: T[] = [];
	for (const code of selected) {
		if (seen.has(code)) continue;
		const found = resolve(code);
		if (found) {
			seen.add(code);
			extras.push(found);
		}
	}
	return [...extras, ...results];
}

function formatLocale(code: string) {
	const locale = getLocale(code);
	return locale ? `${locale.country.flag} ${locale.name}` : code;
}

export function CountryCombobox({
	id,
	value,
	onValueChange,
	disabled,
	className,
	placeholder = "Select country",
}: {
	id?: string;
	value?: CountryCode | null;
	onValueChange: (val: CountryCode) => void;
	disabled?: boolean;
	className?: string;
	placeholder?: string;
}) {
	const [query, setQuery] = React.useState("");

	const filtered: Country[] = React.useMemo(() => {
		const trimmed = query.trim();
		const results = trimmed
			? searchCountries(trimmed, { limit: SEARCH_LIMIT })
			: countries.slice(0, SEARCH_LIMIT);
		return mergeSelected(results, value ? [value] : [], getCountry);
	}, [query, value]);

	const items = React.useMemo(
		() => filtered.map((c) => ({ value: c.code, label: c.name })),
		[filtered],
	);

	const selected = value ? getCountry(value) : undefined;

	return (
		<Combobox
			items={items}
			filter={null}
			value={value ?? null}
			onValueChange={(next) => {
				if (next) onValueChange(next as CountryCode);
			}}
			onOpenChange={(open) => {
				if (!open) setQuery("");
			}}
		>
			<ComboboxTrigger
				render={
					<Button
						id={id}
						type="button"
						variant="neutralNoShadow"
						disabled={disabled}
						className={cn(
							"w-full min-w-[200px] justify-between px-2.5 font-base",
							className,
						)}
					/>
				}
			>
				<span className={cn("truncate", !selected && "text-foreground/50")}>
					{selected ? `${selected.flag} ${selected.name}` : placeholder}
				</span>
			</ComboboxTrigger>
			<ComboboxContent className="w-72">
				<ComboboxInput
					placeholder="Search country..."
					value={query}
					onValueChange={setQuery}
				/>
				<ComboboxList>
					<ComboboxEmpty>No country found.</ComboboxEmpty>
					{filtered.map((country) => (
						<ComboboxItem key={country.code} value={country.code}>
							<span>{country.flag}</span>
							<span className="flex-1 truncate">{country.name}</span>
							<span className="text-xs opacity-60">{country.code}</span>
						</ComboboxItem>
					))}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}

export function CurrencyCombobox({
	id,
	value,
	onValueChange,
	options,
	disabled,
	className,
	placeholder = "Select currency",
}: {
	id?: string;
	value?: CurrencyCode | null;
	onValueChange: (val: CurrencyCode) => void;
	options?: readonly CurrencyCode[];
	disabled?: boolean;
	className?: string;
	placeholder?: string;
}) {
	const [query, setQuery] = React.useState("");

	const pool = React.useMemo(() => {
		if (!options) return FIAT_CURRENCIES;
		const allowed = new Set(options);
		return FIAT_CURRENCIES.filter((c) => allowed.has(c.code));
	}, [options]);

	const filtered: Currency[] = React.useMemo(() => {
		const trimmed = query.trim();
		const allowed = new Set(pool.map((c) => c.code));
		const results = trimmed
			? searchCurrencies(trimmed, { limit: SEARCH_LIMIT }).filter((c) =>
					allowed.has(c.code),
				)
			: pool.slice(0, SEARCH_LIMIT);
		return mergeSelected(results, value ? [value] : [], getCurrency);
	}, [pool, query, value]);

	const items = React.useMemo(
		() => filtered.map((c) => ({ value: c.code, label: c.name })),
		[filtered],
	);

	const selected = value ? getCurrency(value) : undefined;
	const selectedFlag = selected?.main
		? (getCountry(selected.main)?.flag ?? "")
		: "";

	return (
		<Combobox
			items={items}
			filter={null}
			value={value ?? null}
			onValueChange={(next) => {
				if (next) onValueChange(next as CurrencyCode);
			}}
			onOpenChange={(open) => {
				if (!open) setQuery("");
			}}
		>
			<ComboboxTrigger
				render={
					<Button
						id={id}
						type="button"
						variant="neutralNoShadow"
						disabled={disabled}
						className={cn(
							"w-full min-w-[200px] justify-between px-2.5 font-base",
							className,
						)}
					/>
				}
			>
				<span className={cn("truncate", !selected && "text-foreground/50")}>
					{selected
						? `${selectedFlag ? `${selectedFlag} ` : ""}${selected.code} — ${selected.name} (${selected.symbol})`
						: placeholder}
				</span>
			</ComboboxTrigger>
			<ComboboxContent className="w-80">
				<ComboboxInput
					placeholder="Search currency..."
					value={query}
					onValueChange={setQuery}
				/>
				<ComboboxList>
					<ComboboxEmpty>No currency found.</ComboboxEmpty>
					{filtered.map((currency) => {
						const flag = currency.main
							? (getCountry(currency.main)?.flag ?? "")
							: "";
						return (
							<ComboboxItem key={currency.code} value={currency.code}>
								{flag && <span>{flag}</span>}
								<span className="font-heading text-xs">{currency.code}</span>
								<span className="flex-1 truncate">{currency.name}</span>
								<span className="text-xs opacity-60">{currency.symbol}</span>
							</ComboboxItem>
						);
					})}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}

export function CurrencyMultiCombobox({
	id,
	value,
	onValueChange,
	disabled,
	className,
	buttonLabel = "Select Currencies",
}: {
	id?: string;
	value: CurrencyCode[];
	onValueChange: (next: CurrencyCode[]) => void;
	disabled?: boolean;
	className?: string;
	buttonLabel?: string;
}) {
	const [query, setQuery] = React.useState("");

	const filtered = React.useMemo(() => {
		const trimmed = query.trim();
		const results = trimmed
			? searchCurrencies(trimmed, { limit: SEARCH_LIMIT }).filter(
					(c) => c.type === "fiat",
				)
			: FIAT_CURRENCIES.slice(0, SEARCH_LIMIT);
		return mergeSelected(results, value, getCurrency);
	}, [query, value]);

	const items = React.useMemo(
		() => filtered.map((c) => ({ value: c.code, label: c.name })),
		[filtered],
	);

	return (
		<Combobox
			multiple
			items={items}
			filter={null}
			value={value}
			onValueChange={(next) => onValueChange(next as CurrencyCode[])}
			onOpenChange={(open) => {
				if (!open) setQuery("");
			}}
		>
			<ComboboxTrigger
				render={
					<Button
						id={id}
						type="button"
						variant="neutral"
						disabled={disabled}
						className={cn("w-fit justify-between", className)}
					/>
				}
			>
				<PlusIcon />
				<span className="truncate">
					{value.length > 0 ? `${buttonLabel} (${value.length})` : buttonLabel}
				</span>
			</ComboboxTrigger>
			<ComboboxContent className="w-80">
				<ComboboxInput
					placeholder="Search currency..."
					value={query}
					onValueChange={setQuery}
				/>
				<ComboboxList>
					<ComboboxEmpty>No currency found.</ComboboxEmpty>
					{filtered.map((currency) => {
						const flag = currency.main
							? (getCountry(currency.main)?.flag ?? "")
							: "";
						return (
							<ComboboxItem key={currency.code} value={currency.code}>
								{flag && <span>{flag}</span>}
								<span className="font-heading text-xs">{currency.code}</span>
								<span className="flex-1 truncate">{currency.name}</span>
								<span className="text-xs opacity-60">{currency.symbol}</span>
							</ComboboxItem>
						);
					})}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}

export function LocaleCombobox({
	id,
	value,
	onValueChange,
	disabled,
	className,
	placeholder = "Select language",
}: {
	id?: string;
	value?: LocaleCode | null;
	onValueChange: (val: LocaleCode) => void;
	disabled?: boolean;
	className?: string;
	placeholder?: string;
}) {
	const [query, setQuery] = React.useState("");

	const filtered: Locale[] = React.useMemo(() => {
		const trimmed = query.trim();
		const results = trimmed
			? searchLocales(trimmed, { limit: SEARCH_LIMIT })
			: locales.slice(0, SEARCH_LIMIT);
		return mergeSelected(results, value ? [value] : [], getLocale);
	}, [query, value]);

	const items = React.useMemo(
		() => filtered.map((l) => ({ value: l.code, label: l.name })),
		[filtered],
	);

	return (
		<Combobox
			items={items}
			filter={null}
			value={value ?? null}
			onValueChange={(next) => {
				if (next) onValueChange(next as LocaleCode);
			}}
			onOpenChange={(open) => {
				if (!open) setQuery("");
			}}
		>
			<ComboboxTrigger
				render={
					<Button
						id={id}
						type="button"
						variant="neutralNoShadow"
						disabled={disabled}
						className={cn(
							"w-full min-w-[200px] justify-between px-2.5 font-base",
							className,
						)}
					/>
				}
			>
				<span className={cn("truncate", !value && "text-foreground/50")}>
					{value ? formatLocale(value) : placeholder}
				</span>
			</ComboboxTrigger>
			<ComboboxContent className="w-80">
				<ComboboxInput
					placeholder="Search language..."
					value={query}
					onValueChange={setQuery}
				/>
				<ComboboxList>
					<ComboboxEmpty>No language found.</ComboboxEmpty>
					{filtered.map((locale) => (
						<ComboboxItem key={locale.code} value={locale.code}>
							<span>{locale.country.flag}</span>
							<span className="flex-1 truncate">{locale.name}</span>
							<span className="text-xs opacity-60">{locale.code}</span>
						</ComboboxItem>
					))}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}

export function LocaleMultiCombobox({
	id,
	value,
	onValueChange,
	disabled,
	mode = "chips",
	className,
	buttonLabel = "Select Languages",
	placeholder = "Select languages...",
}: {
	id?: string;
	value: LocaleCode[];
	onValueChange: (next: LocaleCode[]) => void;
	disabled?: boolean;
	mode?: "button" | "chips";
	className?: string;
	buttonLabel?: string;
	placeholder?: string;
}) {
	const [query, setQuery] = React.useState("");

	const filtered: Locale[] = React.useMemo(() => {
		const trimmed = query.trim();
		const results = trimmed
			? searchLocales(trimmed, { limit: SEARCH_LIMIT })
			: locales.slice(0, SEARCH_LIMIT);
		return mergeSelected(results, value, getLocale);
	}, [query, value]);

	const items = React.useMemo(
		() => filtered.map((l) => ({ value: l.code, label: l.name })),
		[filtered],
	);

	return (
		<Combobox
			multiple
			items={items}
			filter={null}
			value={value}
			onValueChange={(next) => onValueChange(next as LocaleCode[])}
			onOpenChange={(open) => {
				if (!open) setQuery("");
			}}
		>
			{mode === "button" ? (
				<ComboboxTrigger
					render={
						<Button
							id={id}
							type="button"
							variant="neutral"
							disabled={disabled}
							className={cn("w-fit justify-between", className)}
						/>
					}
				>
					<PlusIcon />
					<span className="truncate">
						{value.length > 0
							? `${buttonLabel} (${value.length})`
							: buttonLabel}
					</span>
				</ComboboxTrigger>
			) : (
				<ComboboxTrigger
					id={id}
					nativeButton={false}
					disabled={disabled}
					render={
						<div
							className={cn(
								"flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-base border-2 border-border bg-secondary-background px-2.5 py-1.5 font-base text-foreground text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 aria-disabled:pointer-events-none aria-disabled:opacity-50",
								className,
							)}
						/>
					}
				>
					{value.length > 0 ? (
						<div className="flex flex-wrap gap-1.5">
							{value.map((code) => (
								<Badge
									key={code}
									variant="default"
									size="sm"
									className="gap-1 pr-1"
								>
									<span>{formatLocale(code)}</span>
									<button
										type="button"
										disabled={disabled}
										aria-label={`Remove ${code}`}
										onPointerDown={(e) => e.stopPropagation()}
										onClick={(e) => {
											e.stopPropagation();
											onValueChange(value.filter((item) => item !== code));
										}}
										className="rounded-xs p-0.5 hover:bg-main hover:text-main-foreground"
									>
										<XIcon className="size-3" />
									</button>
								</Badge>
							))}
						</div>
					) : (
						<span className="truncate text-foreground/50">{placeholder}</span>
					)}
				</ComboboxTrigger>
			)}
			<ComboboxContent className="w-80">
				<ComboboxInput
					placeholder="Search language..."
					value={query}
					onValueChange={setQuery}
				/>
				<ComboboxList>
					<ComboboxEmpty>No language found.</ComboboxEmpty>
					{filtered.map((locale) => (
						<ComboboxItem key={locale.code} value={locale.code}>
							<span>{locale.country.flag}</span>
							<span className="flex-1 truncate">{locale.name}</span>
							<span className="text-xs opacity-60">{locale.code}</span>
						</ComboboxItem>
					))}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}
