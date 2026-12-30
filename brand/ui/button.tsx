"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";

const buttonVariants = cva(
	"inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-brand-sm font-medium text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				default: "bg-brand-primary text-white hover:bg-brand-primary-hover",
				soft: "bg-brand-primary-soft text-brand-primary hover:bg-brand-primary/15",
				outline:
					"border border-brand-line-2 bg-brand-paper text-brand-ink hover:bg-brand-surface",
				surface: "bg-brand-surface text-brand-ink hover:bg-brand-line",
				ink: "bg-brand-ink text-white hover:bg-brand-ink-2",
				amber: "bg-brand-amber text-brand-amber-ink hover:bg-brand-amber/90",
				teal: "bg-brand-teal text-white hover:bg-brand-teal/90",
				ghost: "text-brand-ink hover:bg-brand-primary-soft",
				destructive: "bg-red-500 text-white hover:bg-red-600",
			},
			size: {
				default: "h-10 px-4 py-2",
				xs: "h-8 gap-1.5 px-2.5 text-xs [&_svg]:size-3.5",
				sm: "h-9 px-3.5",
				lg: "h-11 px-6 text-base",
				icon: "size-10",
				"icon-xs": "size-8 [&_svg]:size-3.5",
				"icon-sm": "size-9",
				"icon-lg": "size-11",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

function Button({
	className,
	variant,
	size,
	...props
}: React.ComponentProps<typeof ButtonPrimitive> &
	VariantProps<typeof buttonVariants>) {
	return (
		<ButtonPrimitive
			data-slot="button"
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
