"use client";

import { cn } from "cn";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import * as React from "react";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from "#/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "#/ui/popover";

type ComboboxItemOption = {
	value: string;
	label: string;
};

type ComboboxContextValue = {
	open: boolean;
	setOpen: (open: boolean) => void;
	multiple: boolean;
	value: string | string[] | null;
	onSelect: (itemValue: string) => void;
	items: readonly ComboboxItemOption[];
	shouldFilter: boolean;
};

const ComboboxContext = React.createContext<ComboboxContextValue | null>(null);

function useComboboxContext() {
	const context = React.useContext(ComboboxContext);
	if (!context) {
		throw new Error("Combobox components must be used inside <Combobox>");
	}
	return context;
}

function Combobox({
	open: controlledOpen,
	defaultOpen = false,
	onOpenChange,
	multiple = false,
	value: controlledValue,
	defaultValue = null,
	onValueChange,
	items = [],
	filter,
	children,
}: {
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
	multiple?: boolean;
	value?: string | string[] | null;
	defaultValue?: string | string[] | null;
	onValueChange?: (value: never) => void;
	items?: readonly ComboboxItemOption[];
	filter?: null | ((value: string, search: string) => number);
	children: React.ReactNode;
}) {
	const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
	const [uncontrolledValue, setUncontrolledValue] = React.useState<
		string | string[] | null
	>(defaultValue);

	const open = controlledOpen ?? uncontrolledOpen;
	const value =
		controlledValue !== undefined ? controlledValue : uncontrolledValue;

	const setOpen = React.useCallback(
		(next: boolean) => {
			if (controlledOpen === undefined) setUncontrolledOpen(next);
			onOpenChange?.(next);
		},
		[controlledOpen, onOpenChange],
	);

	const onSelect = React.useCallback(
		(itemValue: string) => {
			if (multiple) {
				const current = Array.isArray(value) ? value : [];
				const exists = current.includes(itemValue);
				const next = exists
					? current.filter((item) => item !== itemValue)
					: [...current, itemValue];
				if (controlledValue === undefined) setUncontrolledValue(next);
				(onValueChange as ((val: string[]) => void) | undefined)?.(next);
				return;
			}

			const next = value === itemValue ? null : itemValue;
			if (controlledValue === undefined) setUncontrolledValue(next);
			(onValueChange as ((val: string | null) => void) | undefined)?.(next);
			setOpen(false);
		},
		[multiple, value, controlledValue, onValueChange, setOpen],
	);

	const contextValue = React.useMemo<ComboboxContextValue>(
		() => ({
			open,
			setOpen,
			multiple,
			value,
			onSelect,
			items,
			shouldFilter: filter !== null,
		}),
		[open, setOpen, multiple, value, onSelect, items, filter],
	);

	return (
		<ComboboxContext.Provider value={contextValue}>
			<Popover open={open} onOpenChange={setOpen}>
				{children}
			</Popover>
		</ComboboxContext.Provider>
	);
}

function ComboboxValue({
	placeholder,
	children,
}: {
	placeholder?: string;
	children?:
		| React.ReactNode
		| ((value: string | string[] | null) => React.ReactNode);
}) {
	const { value, items } = useComboboxContext();

	if (typeof children === "function") {
		return <span data-slot="combobox-value">{children(value)}</span>;
	}

	if (children !== undefined) {
		return <span data-slot="combobox-value">{children}</span>;
	}

	if (Array.isArray(value)) {
		const labels = value
			.map((val) => items.find((item) => item.value === val)?.label ?? val)
			.join(", ");
		return (
			<span data-slot="combobox-value" className="truncate">
				{labels || placeholder}
			</span>
		);
	}

	const label = value
		? (items.find((item) => item.value === value)?.label ?? value)
		: undefined;

	return (
		<span data-slot="combobox-value" className="truncate">
			{label ?? placeholder}
		</span>
	);
}

function ComboboxTrigger({
	className,
	children,
	showChevron = true,
	...props
}: React.ComponentProps<typeof PopoverTrigger> & {
	showChevron?: boolean;
}) {
	const { open } = useComboboxContext();

	return (
		<PopoverTrigger
			data-slot="combobox-trigger"
			role="combobox"
			aria-expanded={open}
			className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
			{...props}
		>
			{children}
			{showChevron && (
				<ChevronsUpDownIcon
					data-slot="combobox-trigger-icon"
					className="ms-auto size-4 shrink-0 opacity-60"
				/>
			)}
		</PopoverTrigger>
	);
}

function ComboboxContent({
	className,
	side = "bottom",
	sideOffset = 6,
	align = "start",
	alignOffset = 0,
	children,
	...props
}: React.ComponentProps<typeof PopoverContent>) {
	const { shouldFilter } = useComboboxContext();

	return (
		<PopoverContent
			data-slot="combobox-content"
			side={side}
			sideOffset={sideOffset}
			align={align}
			alignOffset={alignOffset}
			className={cn(
				"w-(--anchor-width) min-w-[200px] rounded-base border-0 p-0",
				className,
			)}
			{...props}
		>
			<Command
				shouldFilter={shouldFilter}
				className="rounded-base **:data-[slot=command-input-wrapper]:h-9"
			>
				{children}
			</Command>
		</PopoverContent>
	);
}

function ComboboxInput({
	className,
	onChange,
	onValueChange,
	showTrigger: _showTrigger,
	autoFocus = true,
	...props
}: Omit<React.ComponentProps<typeof CommandInput>, "onChange"> & {
	onChange?: React.ChangeEventHandler<HTMLInputElement>;
	showTrigger?: boolean;
}) {
	return (
		<CommandInput
			data-slot="combobox-input"
			autoFocus={autoFocus}
			className={className}
			onValueChange={(next) => {
				onValueChange?.(next);
				onChange?.({
					target: { value: next },
				} as React.ChangeEvent<HTMLInputElement>);
			}}
			{...props}
		/>
	);
}

function ComboboxList({
	className,
	...props
}: React.ComponentProps<typeof CommandList>) {
	return (
		<CommandList
			data-slot="combobox-list"
			className={cn("max-h-64 p-1", className)}
			{...props}
		/>
	);
}

function ComboboxEmpty({
	className,
	...props
}: React.ComponentProps<typeof CommandEmpty>) {
	return (
		<CommandEmpty
			data-slot="combobox-empty"
			className={cn("py-4 text-center text-foreground/60 text-sm", className)}
			{...props}
		/>
	);
}

function ComboboxGroup({
	className,
	...props
}: React.ComponentProps<typeof CommandGroup>) {
	return (
		<CommandGroup
			data-slot="combobox-group"
			className={cn("p-0", className)}
			{...props}
		/>
	);
}

function ComboboxItem({
	className,
	value,
	keywords,
	children,
	onSelect: itemOnSelect,
	...props
}: React.ComponentProps<typeof CommandItem> & {
	value: string;
}) {
	const { value: selectedValue, items, onSelect } = useComboboxContext();
	const isSelected = Array.isArray(selectedValue)
		? selectedValue.includes(value)
		: selectedValue === value;
	const itemLabel = items.find((item) => item.value === value)?.label;

	return (
		<CommandItem
			data-slot="combobox-item"
			value={value}
			keywords={itemLabel ? [itemLabel, ...(keywords ?? [])] : keywords}
			onSelect={(current) => {
				onSelect(value);
				itemOnSelect?.(current);
			}}
			className={cn("pr-8", className)}
			{...props}
		>
			{children}
			<CheckIcon
				className={cn(
					"pointer-events-none absolute right-2 size-4 shrink-0",
					isSelected ? "opacity-100" : "opacity-0",
				)}
			/>
		</CommandItem>
	);
}

function ComboboxSeparator({
	className,
	...props
}: React.ComponentProps<typeof CommandSeparator>) {
	return (
		<CommandSeparator
			data-slot="combobox-separator"
			className={className}
			{...props}
		/>
	);
}

export {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxSeparator,
	ComboboxTrigger,
	ComboboxValue,
};
