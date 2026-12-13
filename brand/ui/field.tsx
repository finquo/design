import { cn } from "cn";
import type * as React from "react";

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="field-group"
			className={cn("flex flex-col gap-4", className)}
			{...props}
		/>
	);
}

function Field({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="field"
			className={cn("flex flex-col gap-1.5", className)}
			{...props}
		/>
	);
}

function FieldLabel({ className, ...props }: React.ComponentProps<"label">) {
	return (
		// biome-ignore lint/a11y/noLabelWithoutControl: associated via htmlFor or nested control at call site
		<label
			data-slot="field-label"
			className={cn(
				"font-medium text-brand-ink text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
				className,
			)}
			{...props}
		/>
	);
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
	return (
		<p
			data-slot="field-description"
			className={cn("text-brand-muted text-xs", className)}
			{...props}
		/>
	);
}

function FieldError({
	className,
	errors,
	children,
	...props
}: React.ComponentProps<"p"> & {
	errors?: Array<{ message?: string } | undefined>;
}) {
	const message = children ?? errors?.find((error) => error?.message)?.message;
	if (!message) return null;

	return (
		<p
			data-slot="field-error"
			role="alert"
			className={cn("font-medium text-red-600 text-xs", className)}
			{...props}
		>
			{message}
		</p>
	);
}

export { Field, FieldDescription, FieldError, FieldGroup, FieldLabel };
