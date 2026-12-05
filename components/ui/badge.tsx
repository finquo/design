"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import * as React from "react";

const badgeVariants = cva(
	"inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap rounded-base border-2 border-border font-base focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none",
	{
		variants: {
			variant: {
				default: "bg-background text-foreground",
				neutral: "bg-secondary-background text-foreground",
				main: "bg-main text-main-foreground",
				amber: "bg-chart-2 text-black",
				violet: "bg-chart-3 text-main-foreground",
				orange: "bg-chart-4 text-foreground",
				teal: "bg-chart-5 text-black",
				red: "bg-red-500 text-foreground",
				green: "bg-green-500 text-black",
			},
			size: {
				sm: "gap-0.5 px-2 py-0 text-[11px] [&>svg]:size-2.5",
				default: "gap-1 px-2.5 py-0.5 text-xs [&>svg]:size-3",
				lg: "gap-1.5 px-3 py-1 text-sm [&>svg]:size-3.5",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

function Badge({
	className,
	variant,
	size,
	render,
	...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
	return useRender({
		defaultTagName: "span",
		render,
		props: mergeProps<"span">(
			{
				className: cn(badgeVariants({ variant, size }), className),
			},
			props,
		),
		state: {
			slot: "badge",
			variant: variant ?? "default",
			size: size ?? "default",
		},
	});
}

export { Badge, badgeVariants };
