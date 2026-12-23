"use client";

import { cn } from "cn";
import { GlobeIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { countries, getCountry, searchCountries } from "world-codes/countries";
import { findCountryByPhone, isPossiblePhone } from "world-codes/relations";
import type { Country, CountryCode } from "world-codes/type";
import { normalizeE164 } from "world-codes/utils";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
	ComboboxValue,
} from "#/ui/combobox";
import { Input } from "#/ui/input";

type PhoneInputSize = "sm" | "default" | "lg";

/** `[10]` -> "10 digits", `[9, 10]` -> "9 or 10 digits", `[5..15]` -> "5-15 digits". Copy of `utils` `formatPhoneLengths` (design cannot import `utils`). */
function formatPhoneLengths(lengths: readonly number[]) {
	const sorted = [...lengths].sort((a, b) => a - b);
	const min = sorted[0];
	const max = sorted[sorted.length - 1];
	if (min === undefined || max === undefined) return "";
	if (min === max) return `${min} digits`;
	if (sorted.length > 2 && max - min + 1 === sorted.length)
		return `${min}-${max} digits`;
	return `${sorted.slice(0, -1).join(", ")} or ${max} digits`;
}

const PHONE_COUNTRIES = countries.filter((c) => c.phones.length > 0);

type PhoneInputProps = Omit<
	React.ComponentProps<"input">,
	"onChange" | "value" | "ref"
> & {
	value?: string;
	onChange?: (value: string) => void;
	defaultCountry?: CountryCode;
	international?: boolean;
	variant?: PhoneInputSize;
	popupClassName?: string;
	scrollAreaClassName?: string;
};

function PhoneInput({
	className,
	variant = "default",
	popupClassName,
	scrollAreaClassName,
	defaultCountry = "IN",
	international: _international,
	disabled,
	onChange,
	value = "",
	...props
}: PhoneInputProps) {
	const [countryState, setCountryState] = useState<CountryCode>(
		() =>
			(value ? findCountryByPhone(value)?.country.code : undefined) ??
			defaultCountry,
	);
	const [searchValue, setSearchValue] = useState("");

	const matched = useMemo(
		() => (value.startsWith("+") ? findCountryByPhone(value) : undefined),
		[value],
	);

	// Keep an explicitly chosen shared-code country (e.g. CA for +1) unless
	// the E.164 calling code in `value` changed to another zone.
	const activeCountryCode: CountryCode = useMemo(() => {
		if (!matched?.national) return countryState;
		const current = getCountry(countryState);
		if (current?.phones.includes(matched.phone.code)) return countryState;
		return matched.country.code;
	}, [countryState, matched]);

	const activeCountry = getCountry(activeCountryCode);
	const activeDial = activeCountry?.phones[0] ?? "91";

	const nationalValue = useMemo(() => {
		if (!value) return "";
		if (!value.startsWith("+")) return value;
		if (matched) return matched.national;
		const prefix = `+${activeDial}`;
		return value.startsWith(prefix)
			? value.slice(prefix.length)
			: value.slice(1);
	}, [value, matched, activeDial]);

	const lengthError = useMemo(() => {
		if (
			!nationalValue.replace(/\D/g, "") ||
			isPossiblePhone(value, activeCountryCode)
		)
			return undefined;
		const lengths = activeCountry?.phoneLengths ?? [];
		return lengths.length
			? `Enter ${formatPhoneLengths(lengths)} for ${activeCountry?.name}`
			: undefined;
	}, [value, nationalValue, activeCountryCode, activeCountry]);

	const filteredCountries = useMemo(() => {
		const raw = searchValue.trim();
		if (!raw) return PHONE_COUNTRIES;

		const query = raw.replace(/^\+/, "");
		const byCode = /^\d+$/.test(query)
			? PHONE_COUNTRIES.filter((c) =>
					c.phones.some((code) => code.startsWith(query)),
				)
			: [];
		const byText = searchCountries(raw).filter((c) => c.phones.length > 0);
		const seen = new Set<CountryCode>();
		const combined: Country[] = [];
		for (const item of [...byCode, ...byText]) {
			if (seen.has(item.code)) continue;
			seen.add(item.code);
			combined.push(item);
		}
		return combined;
	}, [searchValue]);

	const comboboxItems = useMemo(
		() =>
			filteredCountries.map((c) => ({
				value: c.code,
				label: c.name,
			})),
		[filteredCountries],
	);

	const handleCountryChange = (nextCode: CountryCode | null) => {
		if (!nextCode) return;
		setCountryState(nextCode);
		const nextDial = getCountry(nextCode)?.phones[0];
		if (!nextDial) return;
		const digits = nationalValue.replace(/\D/g, "");
		if (digits) {
			onChange?.(`+${nextDial}${digits}`);
		} else if (value) {
			onChange?.("");
		}
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const raw = e.target.value;
		if (!raw.trim()) {
			onChange?.("");
			return;
		}

		if (raw.trim().startsWith("+") || raw.trim().startsWith("00")) {
			const e164 = normalizeE164(raw);
			if (e164) {
				const found = findCountryByPhone(e164);
				if (found) setCountryState(found.country.code);
				onChange?.(e164);
				return;
			}
		}

		const digits = raw.replace(/\D/g, "");
		if (!digits) {
			onChange?.("");
			return;
		}
		onChange?.(`+${activeDial}${digits}`);
	};

	return (
		<div className="flex w-full min-w-0 flex-col gap-1">
			<div
				className={cn(
					// Same surface and focus ring as InputGroup: the country trigger
					// and the number field read as one control.
					"group/input-group relative flex h-10 w-full min-w-0 items-center rounded-base border-2 border-border bg-secondary-background outline-none transition-colors has-[[data-slot][aria-invalid=true]]:border-red-500 has-disabled:opacity-50 has-[[data-slot=combobox-trigger]:focus-visible]:ring-2 has-[[data-slot=combobox-trigger]:focus-visible]:ring-black has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-black has-[[data-slot=combobox-trigger]:focus-visible]:ring-offset-2 has-[[data-slot=input-group-control]:focus-visible]:ring-offset-2",
					variant === "sm" && "h-8",
					variant === "lg" && "h-11",
					className,
				)}
			>
				<Combobox
					items={comboboxItems}
					filter={null}
					value={activeCountryCode}
					onValueChange={handleCountryChange}
				>
					<ComboboxTrigger
						disabled={disabled}
						showChevron={false}
						className="flex h-full shrink-0 items-center gap-1.5 rounded-s-base rounded-e-none border-border border-e-2 px-2.5 text-foreground outline-none disabled:opacity-50"
					>
						<span className="sr-only">
							<ComboboxValue />
						</span>
						<FlagEmoji flag={activeCountry?.flag} name={activeCountry?.name} />
						<span className="font-base text-xs opacity-70">{`+${activeDial}`}</span>
					</ComboboxTrigger>
					<ComboboxContent className={cn("w-xs", popupClassName)}>
						<ComboboxInput
							placeholder="e.g. India or +91"
							value={searchValue}
							onValueChange={setSearchValue}
						/>
						<ComboboxList className={scrollAreaClassName}>
							<ComboboxEmpty>No country found.</ComboboxEmpty>
							{filteredCountries.map((country) => (
								<ComboboxItem
									key={country.code}
									value={country.code}
									className="flex items-center gap-2"
								>
									<FlagEmoji flag={country.flag} name={country.name} />
									<span className="flex-1 truncate text-sm">
										{country.name}
									</span>
									<span className="text-sm opacity-60">
										{`+${country.phones[0]}`}
									</span>
								</ComboboxItem>
							))}
						</ComboboxList>
					</ComboboxContent>
				</Combobox>
				<Input
					data-slot="input-group-control"
					type="tel"
					inputMode="tel"
					disabled={disabled}
					value={nationalValue}
					aria-invalid={lengthError ? true : undefined}
					onChange={handleInputChange}
					className={cn(
						"h-full flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 disabled:bg-transparent aria-invalid:ring-0",
						variant === "sm" && "text-xs",
					)}
					{...props}
				/>
			</div>
			{lengthError && <p className="text-red-500 text-xs">{lengthError}</p>}
		</div>
	);
}

function FlagEmoji({ flag, name }: { flag?: string; name?: string }) {
	if (!flag) {
		return <GlobeIcon className="size-4 shrink-0 opacity-60" />;
	}
	return (
		<span
			role="img"
			aria-label={name ?? "Flag"}
			className="flex size-4 shrink-0 items-center justify-center text-base leading-none"
		>
			{flag}
		</span>
	);
}

export { PhoneInput };
