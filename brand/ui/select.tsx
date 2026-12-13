"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cn } from "cn";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import type * as React from "react";

const Select = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;

function SelectTrigger({
	className,
	children,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
	return (
		<SelectPrimitive.Trigger
			data-slot="select-trigger"
			className={cn(
				"flex h-10 w-full items-center justify-between gap-2 rounded-brand-sm border border-brand-line-2 bg-brand-paper px-3 text-brand-ink text-sm outline-none transition-colors focus-visible:border-brand-primary focus-visible:ring-2 focus-visible:ring-brand-primary/20 disabled:cursor-not-allowed disabled:opacity-50 data-placeholder:text-brand-muted",
				className,
			)}
			{...props}
		>
			{children}
			<SelectPrimitive.Icon className="shrink-0 text-brand-muted">
				<ChevronDownIcon className="size-4" />
			</SelectPrimitive.Icon>
		</SelectPrimitive.Trigger>
	);
}

function SelectContent({
	className,
	children,
	sideOffset = 6,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Popup> & {
	sideOffset?: number;
}) {
	return (
		<SelectPrimitive.Portal>
			<SelectPrimitive.Positioner sideOffset={sideOffset} className="z-50">
				<SelectPrimitive.Popup
					data-slot="select-content"
					className={cn(
						"max-h-72 min-w-(--anchor-width) overflow-y-auto rounded-brand border border-brand-line bg-brand-paper p-1 text-brand-ink shadow-brand-lift outline-none",
						className,
					)}
					{...props}
				>
					{children}
				</SelectPrimitive.Popup>
			</SelectPrimitive.Positioner>
		</SelectPrimitive.Portal>
	);
}

function SelectItem({
	className,
	children,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
	return (
		<SelectPrimitive.Item
			data-slot="select-item"
			className={cn(
				"relative flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-brand-sm px-2.5 py-2 text-sm outline-none transition-colors data-disabled:pointer-events-none data-highlighted:bg-brand-primary-soft data-selected:font-medium data-highlighted:text-brand-primary data-disabled:opacity-50",
				className,
			)}
			{...props}
		>
			<SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
			<SelectPrimitive.ItemIndicator className="text-brand-primary">
				<CheckIcon className="size-4" />
			</SelectPrimitive.ItemIndicator>
		</SelectPrimitive.Item>
	);
}

function SelectGroupLabel({
	className,
	...props
}: React.ComponentProps<typeof SelectPrimitive.GroupLabel>) {
	return (
		<SelectPrimitive.GroupLabel
			data-slot="select-group-label"
			className={cn(
				"px-2.5 py-1.5 font-medium text-brand-muted text-xs",
				className,
			)}
			{...props}
		/>
	);
}

export {
	Select,
	SelectContent,
	SelectGroup,
	SelectGroupLabel,
	SelectItem,
	SelectTrigger,
	SelectValue,
};
