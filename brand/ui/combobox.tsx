"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { cn } from "cn";
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from "lucide-react";
import * as React from "react";
import { Button } from "./button";

const Combobox = ComboboxPrimitive.Root;

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
	return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

function ComboboxTrigger({
	className,
	children,
	...props
}: ComboboxPrimitive.Trigger.Props) {
	return (
		<ComboboxPrimitive.Trigger
			data-slot="combobox-trigger"
			className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
			{...props}
		>
			{children}
			<ChevronDownIcon className="pointer-events-none ms-auto size-4 shrink-0 text-brand-muted" />
		</ComboboxPrimitive.Trigger>
	);
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
	return (
		<ComboboxPrimitive.Clear
			data-slot="combobox-clear"
			render={<Button type="button" variant="ghost" size="icon-xs" />}
			className={cn("size-6 text-brand-muted", className)}
			{...props}
		>
			<XIcon className="pointer-events-none size-3.5" />
		</ComboboxPrimitive.Clear>
	);
}

function ComboboxInput({
	className,
	children,
	disabled = false,
	showTrigger = true,
	showClear = false,
	...props
}: ComboboxPrimitive.Input.Props & {
	showTrigger?: boolean;
	showClear?: boolean;
}) {
	return (
		<div
			data-slot="combobox-input-wrapper"
			className={cn(
				"flex h-10 w-auto items-center gap-2 rounded-brand-sm border border-brand-line-2 bg-brand-paper px-3 text-brand-ink text-sm outline-none transition-colors focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/20",
				className,
			)}
		>
			<SearchIcon className="size-4 shrink-0 text-brand-muted" />
			<ComboboxPrimitive.Input
				disabled={disabled}
				className="w-full min-w-0 bg-transparent py-2 text-brand-ink text-sm outline-none placeholder:text-brand-muted disabled:cursor-not-allowed disabled:opacity-50"
				{...props}
			/>
			{showTrigger && (
				<ComboboxTrigger
					render={<Button type="button" variant="ghost" size="icon-xs" />}
					className="size-6 shrink-0"
					disabled={disabled}
				/>
			)}
			{showClear && <ComboboxClear disabled={disabled} />}
			{children}
		</div>
	);
}

function ComboboxContent({
	className,
	side = "bottom",
	sideOffset = 6,
	align = "start",
	alignOffset = 0,
	anchor,
	container,
	...props
}: ComboboxPrimitive.Popup.Props &
	Pick<
		ComboboxPrimitive.Positioner.Props,
		"side" | "align" | "sideOffset" | "alignOffset" | "anchor"
	> &
	Pick<ComboboxPrimitive.Portal.Props, "container">) {
	const [portalHost, setPortalHost] = React.useState<HTMLElement | undefined>(
		undefined,
	);
	const markerRef = React.useRef<HTMLSpanElement | null>(null);

	React.useLayoutEffect(() => {
		if (container !== undefined) return;
		const host =
			markerRef.current?.closest<HTMLElement>(
				'[data-slot="drawer-content"], [data-slot="dialog-content"]',
			) ?? undefined;
		setPortalHost(host);
	}, [container]);

	return (
		<>
			<span ref={markerRef} className="hidden" aria-hidden="true" />
			<ComboboxPrimitive.Portal container={container ?? portalHost}>
				<ComboboxPrimitive.Positioner
					side={side}
					sideOffset={sideOffset}
					align={align}
					alignOffset={alignOffset}
					anchor={anchor}
					className="isolate z-50"
				>
					<ComboboxPrimitive.Popup
						data-slot="combobox-content"
						data-chips={!!anchor}
						className={cn(
							"group/combobox-content pointer-events-auto relative max-h-(--available-height) w-(--anchor-width) min-w-[calc(var(--anchor-width)+--spacing(7))] max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-brand border border-brand-line bg-brand-paper text-brand-ink shadow-brand-lift outline-none data-[chips=true]:min-w-(--anchor-width) *:data-[slot=combobox-input-wrapper]:m-1.5 *:data-[slot=combobox-input-wrapper]:mb-0 *:data-[slot=combobox-input-wrapper]:h-9",
							className,
						)}
						{...props}
					/>
				</ComboboxPrimitive.Positioner>
			</ComboboxPrimitive.Portal>
		</>
	);
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
	return (
		<ComboboxPrimitive.List
			data-slot="combobox-list"
			className={cn(
				"max-h-72 scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
				className,
			)}
			{...props}
		/>
	);
}

function ComboboxItem({
	className,
	children,
	...props
}: ComboboxPrimitive.Item.Props) {
	return (
		<ComboboxPrimitive.Item
			data-slot="combobox-item"
			className={cn(
				"relative flex w-full cursor-pointer select-none items-center gap-2 rounded-brand-sm py-2 pr-8 pl-2.5 text-sm outline-none transition-colors data-disabled:pointer-events-none data-highlighted:bg-brand-primary-soft data-selected:font-medium data-highlighted:text-brand-primary data-disabled:opacity-50 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
				className,
			)}
			{...props}
		>
			{children}
			<ComboboxPrimitive.ItemIndicator
				render={
					<span className="pointer-events-none absolute right-2.5 flex size-4 items-center justify-center text-brand-primary" />
				}
			>
				<CheckIcon className="pointer-events-none size-4" />
			</ComboboxPrimitive.ItemIndicator>
		</ComboboxPrimitive.Item>
	);
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
	return (
		<ComboboxPrimitive.Group
			data-slot="combobox-group"
			className={cn(className)}
			{...props}
		/>
	);
}

function ComboboxLabel({
	className,
	...props
}: ComboboxPrimitive.GroupLabel.Props) {
	return (
		<ComboboxPrimitive.GroupLabel
			data-slot="combobox-label"
			className={cn(
				"px-2.5 py-1.5 font-medium text-brand-muted text-xs",
				className,
			)}
			{...props}
		/>
	);
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
	return (
		<ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
	);
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
	return (
		<ComboboxPrimitive.Empty
			data-slot="combobox-empty"
			className={cn(
				"hidden w-full justify-center py-3 text-center text-brand-muted text-sm group-data-empty/combobox-content:flex",
				className,
			)}
			{...props}
		/>
	);
}

function ComboboxSeparator({
	className,
	...props
}: ComboboxPrimitive.Separator.Props) {
	return (
		<ComboboxPrimitive.Separator
			data-slot="combobox-separator"
			className={cn("-mx-1 my-1 h-px bg-brand-line", className)}
			{...props}
		/>
	);
}

function ComboboxChips({
	className,
	...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
	ComboboxPrimitive.Chips.Props) {
	return (
		<ComboboxPrimitive.Chips
			data-slot="combobox-chips"
			className={cn(
				"flex min-h-10 flex-wrap items-center gap-1.5 rounded-brand-sm border border-brand-line-2 bg-brand-paper px-2.5 py-1.5 text-brand-ink text-sm outline-none transition-colors focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/20 has-aria-invalid:border-red-500 has-data-[slot=combobox-chip]:px-1.5",
				className,
			)}
			{...props}
		/>
	);
}

function ComboboxChip({
	className,
	children,
	showRemove = true,
	...props
}: ComboboxPrimitive.Chip.Props & {
	showRemove?: boolean;
}) {
	return (
		<ComboboxPrimitive.Chip
			data-slot="combobox-chip"
			className={cn(
				"flex h-6 w-fit items-center justify-center gap-1 whitespace-nowrap rounded-brand-sm border border-brand-line bg-brand-surface px-2 font-medium text-brand-ink text-xs has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-data-[slot=combobox-chip-remove]:pr-0.5 has-disabled:opacity-50",
				className,
			)}
			{...props}
		>
			{children}
			{showRemove && (
				<ComboboxPrimitive.ChipRemove
					render={<Button type="button" variant="ghost" size="icon-xs" />}
					className="-mr-0.5 size-4 text-brand-muted hover:text-brand-ink"
					data-slot="combobox-chip-remove"
				>
					<XIcon className="pointer-events-none size-3" />
				</ComboboxPrimitive.ChipRemove>
			)}
		</ComboboxPrimitive.Chip>
	);
}

function ComboboxChipsInput({
	className,
	...props
}: ComboboxPrimitive.Input.Props) {
	return (
		<ComboboxPrimitive.Input
			data-slot="combobox-chip-input"
			className={cn(
				"min-w-16 flex-1 bg-transparent text-brand-ink outline-none placeholder:text-brand-muted",
				className,
			)}
			{...props}
		/>
	);
}

function useComboboxAnchor() {
	return React.useRef<HTMLDivElement | null>(null);
}

export {
	Combobox,
	ComboboxChip,
	ComboboxChips,
	ComboboxChipsInput,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInput,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
	ComboboxSeparator,
	ComboboxTrigger,
	ComboboxValue,
	useComboboxAnchor,
};
