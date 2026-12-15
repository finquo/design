import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";

const buttonGroupVariants = cva(
	"flex w-fit items-stretch has-[>[data-slot=button-group]]:gap-2 [&>*]:focus-visible:relative [&>*]:focus-visible:z-10",
	{
		variants: {
			orientation: {
				horizontal: "",
				vertical: "flex-col",
			},
			wrap: {
				true: "flex-wrap gap-1.5",
				false: "",
			},
		},
		compoundVariants: [
			{
				orientation: "horizontal",
				wrap: false,
				class:
					"[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
			},
			{
				orientation: "vertical",
				wrap: false,
				class:
					"[&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none",
			},
		],
		defaultVariants: {
			orientation: "horizontal",
			wrap: false,
		},
	},
);

function ButtonGroup({
	className,
	orientation,
	wrap,
	...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
	return (
		// biome-ignore lint/a11y/useSemanticElements: role="group" is standard for ButtonGroup
		<div
			role="group"
			data-slot="button-group"
			data-orientation={orientation}
			className={cn(buttonGroupVariants({ orientation, wrap }), className)}
			{...props}
		/>
	);
}

function ButtonGroupText({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"flex items-center gap-2 rounded-brand-sm border border-brand-line-2 bg-brand-surface px-3 font-medium text-brand-ink text-sm [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
				className,
			)}
			{...props}
		/>
	);
}

function ButtonGroupSeparator({
	className,
	orientation = "vertical",
	...props
}: React.ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }) {
	return (
		<div
			data-slot="button-group-separator"
			data-orientation={orientation}
			className={cn(
				"relative self-stretch bg-brand-line-2 data-[orientation=horizontal]:h-px data-[orientation=vertical]:w-px",
				className,
			)}
			{...props}
		/>
	);
}

export {
	ButtonGroup,
	ButtonGroupSeparator,
	ButtonGroupText,
	buttonGroupVariants,
};
