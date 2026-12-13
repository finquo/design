"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";

function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			role="list"
			data-slot="item-group"
			className={cn(
				"group/item-group flex w-full flex-col gap-3 has-data-[size=sm]:gap-2 has-data-[size=xs]:gap-1.5",
				className,
			)}
			{...props}
		/>
	);
}

const itemVariants = cva(
	"group/item flex w-full flex-wrap items-center rounded-brand border border-brand-line text-sm outline-none transition-colors duration-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 [a]:transition-colors [a]:hover:bg-brand-primary-soft [button]:transition-colors [button]:hover:bg-brand-primary-soft",
	{
		variants: {
			variant: {
				default: "bg-brand-paper text-brand-ink",
				surface: "bg-brand-surface text-brand-ink",
				primary: "border-transparent bg-brand-primary text-white",
				primarySoft:
					"border-brand-primary/20 bg-brand-primary-soft text-brand-ink",
				amber: "border-brand-amber/30 bg-brand-amber-soft text-brand-amber-ink",
				teal: "border-brand-teal/25 bg-brand-teal-soft text-brand-teal",
				red: "border-red-500/30 bg-red-500 text-white",
			},
			size: {
				default: "gap-3.5 px-4 py-3.5",
				sm: "gap-2.5 px-3 py-2.5",
				xs: "gap-2 px-2.5 py-2",
			},
			orientation: {
				horizontal: "",
				vertical: "flex-col items-start",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
			orientation: "horizontal",
		},
	},
);

function Item({
	className,
	variant = "default",
	size = "default",
	orientation = "horizontal",
	render,
	...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof itemVariants>) {
	return useRender({
		defaultTagName: "div",
		props: mergeProps<"div">(
			{
				className: cn(itemVariants({ variant, size, orientation, className })),
			},
			props,
		),
		render,
		state: {
			slot: "item",
			variant,
			size,
			orientation,
		},
	});
}

function ItemMedia({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="item-media"
			className={cn("flex shrink-0 items-center justify-center", className)}
			{...props}
		/>
	);
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="item-content"
			className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)}
			{...props}
		/>
	);
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="item-title"
			className={cn("font-medium leading-snug", className)}
			{...props}
		/>
	);
}

function ItemDescription({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="item-description"
			className={cn("text-brand-muted text-xs", className)}
			{...props}
		/>
	);
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="item-actions"
			className={cn("flex shrink-0 items-center gap-2", className)}
			{...props}
		/>
	);
}

export {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
	itemVariants,
};
