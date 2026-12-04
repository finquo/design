import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";

const cardVariants = cva(
	"group/card flex flex-col gap-(--card-spacing) rounded-base border-2 border-border py-(--card-spacing) font-base shadow-shadow [--card-spacing:--spacing(6)] data-[size=sm]:[--card-spacing:--spacing(4)]",
	{
		variants: {
			variant: {
				default: "bg-secondary-background text-foreground",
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

function Card({
	className,
	variant = "default",
	size = "default",
	...props
}: React.ComponentProps<"div"> &
	VariantProps<typeof cardVariants> & { size?: "default" | "sm" }) {
	return (
		<div
			data-slot="card"
			data-variant={variant}
			data-size={size}
			className={cn(cardVariants({ variant, className }))}
			{...props}
		/>
	);
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-header"
			className={cn(
				"@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-(--card-spacing)",
				className,
			)}
			{...props}
		/>
	);
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-title"
			className={cn("font-heading leading-none", className)}
			{...props}
		/>
	);
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-description"
			className={cn("font-base text-sm", className)}
			{...props}
		/>
	);
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-action"
			className={cn(
				"col-start-2 row-span-2 row-start-1 self-start justify-self-end",
				className,
			)}
			{...props}
		/>
	);
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-content"
			className={cn("px-(--card-spacing)", className)}
			{...props}
		/>
	);
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="card-footer"
			className={cn(
				"flex flex-wrap items-center gap-(--card-spacing) px-(--card-spacing) md:flex-nowrap [.border-t]:pt-(--card-spacing)",
				className,
			)}
			{...props}
		/>
	);
}

export {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
	cardVariants,
};
