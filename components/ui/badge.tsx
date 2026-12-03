"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import * as React from "react";

const badgeVariants = cva(
	"inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-base border-2 border-border px-2.5 py-0.5 font-base text-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none [&>svg]:size-3",
	{
		variants: {
			variant: {
				default: "bg-background text-foreground",
				neutral: "bg-secondary-background text-foreground",
				main: "bg-main text-main-foreground",
				amber: "bg-chart-2 text-foreground",
				violet: "bg-chart-3 text-main-foreground",
				orange: "bg-chart-4 text-foreground",
				teal: "bg-chart-5 text-foreground",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

function Badge({
	className,
	variant,
	render,
	...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
	return useRender({
		defaultTagName: "span",
		render,
		props: mergeProps<"span">(
			{
				className: cn(badgeVariants({ variant }), className),
			},
			props,
		),
		state: {
			slot: "badge",
			variant: variant ?? "default",
		},
	});
}

export { Badge, badgeVariants };
