import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";

const badgeVariants = cva(
	"inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-brand-sm border px-2 py-0.5 font-medium text-xs transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
	{
		variants: {
			variant: {
				default: "border-transparent bg-brand-primary text-white",
				soft: "border-brand-primary/20 bg-brand-primary-soft text-brand-primary",
				surface: "border-brand-line bg-brand-surface text-brand-ink",
				amber: "border-brand-amber/30 bg-brand-amber-soft text-brand-amber-ink",
				teal: "border-brand-teal/25 bg-brand-teal-soft text-brand-teal",
				outline: "border-brand-line-2 bg-brand-paper text-brand-ink",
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
	...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
	return (
		<span
			data-slot="badge"
			className={cn(badgeVariants({ variant }), className)}
			{...props}
		/>
	);
}

export { Badge, badgeVariants };
