"use client";

import { cn } from "cn";
import { GlobeIcon } from "lucide-react";
import { createContext, useContext, useMemo, useState } from "react";
import * as BasePhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxSeparator,
	ComboboxTrigger,
	ComboboxValue,
} from "#/ui/combobox";
import { Input } from "#/ui/input";
import { ScrollArea } from "#/ui/scroll-area";

type PhoneInputSize = "sm" | "default" | "lg";

const PhoneInputContext = createContext<{
	variant: PhoneInputSize;
	popupClassName?: string;
	scrollAreaClassName?: string;
}>({
	variant: "default",
	popupClassName: undefined,
	scrollAreaClassName: undefined,
});

type PhoneInputProps = Omit<
	React.ComponentProps<"input">,
	"onChange" | "value" | "ref"
> &
	Omit<
		BasePhoneInput.Props<typeof BasePhoneInput.default>,
		"onChange" | "variant" | "popupClassName" | "scrollAreaClassName"
	> & {
		onChange?: (value: BasePhoneInput.Value) => void;
		variant?: PhoneInputSize;
		popupClassName?: string;
		scrollAreaClassName?: string;
	};

function PhoneInput({
	className,
	variant,
	popupClassName,
	scrollAreaClassName,
	onChange,
	value,
	...props
}: PhoneInputProps) {
	const phoneInputSize = variant || "default";
	return (
		<PhoneInputContext.Provider
			value={{ variant: phoneInputSize, popupClassName, scrollAreaClassName }}
		>
			<BasePhoneInput.default
				className={cn(
					// Same surface and focus ring as InputGroup: the country trigger
					// and the number field read as one control.
					"group/input-group relative flex h-10 w-full min-w-0 items-center rounded-base border-2 border-border bg-secondary-background outline-none transition-colors has-[[data-slot][aria-invalid=true]]:border-red-500 has-disabled:opacity-50 has-[[data-slot=combobox-trigger]:focus-visible]:ring-2 has-[[data-slot=combobox-trigger]:focus-visible]:ring-black has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-black has-[[data-slot=combobox-trigger]:focus-visible]:ring-offset-2 has-[[data-slot=input-group-control]:focus-visible]:ring-offset-2",
					phoneInputSize === "sm" && "h-8",
					phoneInputSize === "lg" && "h-11",
					className,
				)}
				flagComponent={FlagComponent}
				countrySelectComponent={CountrySelect}
				inputComponent={InputComponent}
				smartCaret={false}
				value={value || undefined}
				onChange={(value) => onChange?.(value || ("" as BasePhoneInput.Value))}
				{...props}
			/>
		</PhoneInputContext.Provider>
	);
}

function InputComponent({
	className,
	...props
}: React.ComponentProps<typeof Input>) {
	const { variant } = useContext(PhoneInputContext);

	return (
		<Input
			data-slot="input-group-control"
			className={cn(
				"h-full flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 disabled:bg-transparent aria-invalid:ring-0",
				variant === "sm" && "text-xs",
				className,
			)}
			{...props}
		/>
	);
}

type CountryEntry = {
	label: string;
	value: BasePhoneInput.Country | undefined;
};

type CountrySelectProps = {
	disabled?: boolean;
	value: BasePhoneInput.Country;
	options: CountryEntry[];
	onChange: (country: BasePhoneInput.Country) => void;
};

function CountrySelect({
	disabled,
	value: selectedCountry,
	options: countryList,
	onChange,
}: CountrySelectProps) {
	const { popupClassName, scrollAreaClassName } = useContext(PhoneInputContext);
	const [searchValue, setSearchValue] = useState("");

	// Only countries with a code render as rows (the library's "International"
	// option has none), so the rows, the empty state and the list's guard below
	// count the same entries.
	const filteredCountries = useMemo(() => {
		const query = searchValue.toLowerCase();
		return countryList.filter(
			({ value, label }) => value && label.toLowerCase().includes(query),
		);
	}, [countryList, searchValue]);

	return (
		<Combobox
			items={filteredCountries}
			value={selectedCountry || ""}
			onValueChange={(country: BasePhoneInput.Country | null) => {
				if (country) {
					onChange(country);
				}
			}}
		>
			<ComboboxTrigger
				disabled={disabled}
				className="flex h-full items-center gap-1 rounded-s-base rounded-e-none border-border border-e-2 px-2.5 text-foreground outline-none disabled:opacity-50"
			>
				<span className="sr-only">
					<ComboboxValue />
				</span>
				<FlagComponent
					country={selectedCountry}
					countryName={selectedCountry}
				/>
			</ComboboxTrigger>
			<ComboboxContent className={cn("w-xs", popupClassName)}>
				<ComboboxInput
					className={
						"!ring-0 !m-0 !p-0 rounded-none border-none bg-transparent outline-none"
					}
					placeholder="e.g. India"
					value={searchValue}
					onChange={(e) => setSearchValue(e.target.value)}
					showTrigger={false}
				/>
				<ComboboxEmpty className="px-4 py-2.5">No country found.</ComboboxEmpty>
				{/* The rows scroll inside the list's own max height, its per-style
            padding moved inside, so the last country can be reached; the list
            itself must not scroll too. Not rendered while nothing matches: an
            emptied scroll area kept its old thumb below the popup. */}
				<ComboboxList className="p-0">
					{filteredCountries.length > 0 && (
						<div className="relative flex max-h-[inherit]">
							<div className="flex max-h-[inherit] w-full scroll-pt-2 scroll-pb-2 flex-col overscroll-contain p-1">
								<ScrollArea
									className={cn(
										"size-full min-h-0 **:data-[slot=scroll-area-scrollbar]:m-0 [&_[data-slot=scroll-area-viewport]]:h-full [&_[data-slot=scroll-area-viewport]]:overscroll-contain",
										scrollAreaClassName,
									)}
								>
									{filteredCountries.map((item: CountryEntry) =>
										item.value ? (
											<ComboboxItem
												key={item.value}
												value={item.value}
												className="flex items-center gap-2"
											>
												<FlagComponent
													country={item.value}
													countryName={item.label}
												/>
												<span className="flex-1 text-sm">{item.label}</span>
												<span className="text-sm opacity-60">
													{`+${BasePhoneInput.getCountryCallingCode(item.value)}`}
												</span>
											</ComboboxItem>
										) : null,
									)}
								</ScrollArea>
							</div>
						</div>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}

function FlagComponent({ country, countryName }: BasePhoneInput.FlagProps) {
	const Flag = flags[country];

	return (
		<span className="flex h-4 w-4 items-center justify-center [&_svg:not([class*='size-'])]:size-full! [&_svg:not([class*='size-'])]:rounded-[5px]">
			{Flag ? (
				<Flag title={countryName} />
			) : (
				<GlobeIcon className="size-4 opacity-60" />
			)}
		</span>
	);
}

export { PhoneInput };
