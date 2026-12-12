"use client";

import { Radio as RadioPrimitive } from "@animate-ui/react/primitives/base-ui/radio";
import { RadioGroup as RadioGroupPrimitive } from "@animate-ui/react/primitives/base-ui/radio-group";
import { cn } from "cn";
import { Circle } from "lucide-react";
import type * as React from "react";

function RadioGroup({
	className,
	...props
}: React.ComponentProps<typeof RadioGroupPrimitive>) {
	return (
		<RadioGroupPrimitive
			data-slot="radio-group"
			className={cn("grid gap-2", className)}
			{...props}
		/>
	);
}

function RadioGroupItem({
	className,
	...props
}: React.ComponentProps<typeof RadioPrimitive.Root>) {
	return (
		<RadioPrimitive.Root
			data-slot="radio-group-item"
			className={cn(
				"inline-flex aspect-square size-4 items-center justify-center rounded-full border-2 border-border text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-invalid:border-red-500 aria-invalid:text-red-500 data-disabled:cursor-not-allowed data-disabled:opacity-50",
				className,
			)}
			{...props}
		>
			<RadioPrimitive.Indicator
				data-slot="radio-group-indicator"
				className="flex items-center justify-center"
			>
				<Circle className="size-2 fill-current text-current" />
			</RadioPrimitive.Indicator>
		</RadioPrimitive.Root>
	);
}

export { RadioGroup, RadioGroupItem };
