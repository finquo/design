"use client";

import { Progress as ProgressPrimitive } from "@animate-ui/react/primitives/base-ui/progress";
import { cn } from "cn";
import type * as React from "react";

function Progress({
	className,
	children,
	value,
	...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
	return (
		<ProgressPrimitive.Root
			data-slot="progress"
			value={value}
			className={cn("flex w-full flex-wrap gap-2", className)}
			{...props}
		>
			{children}
			<ProgressTrack>
				<ProgressIndicator />
			</ProgressTrack>
		</ProgressPrimitive.Root>
	);
}

function ProgressTrack({
	className,
	...props
}: React.ComponentProps<typeof ProgressPrimitive.Track>) {
	return (
		<ProgressPrimitive.Track
			data-slot="progress-track"
			className={cn(
				"relative h-4 w-full overflow-hidden rounded-base border-2 border-border bg-secondary-background",
				className,
			)}
			{...props}
		/>
	);
}

function ProgressIndicator({
	className,
	...props
}: React.ComponentProps<typeof ProgressPrimitive.Indicator>) {
	return (
		<ProgressPrimitive.Indicator
			data-slot="progress-indicator"
			className={cn("h-full border-border bg-main", className)}
			{...props}
		/>
	);
}

function ProgressLabel({
	className,
	...props
}: React.ComponentProps<typeof ProgressPrimitive.Label>) {
	return (
		<ProgressPrimitive.Label
			data-slot="progress-label"
			className={cn("font-heading text-foreground text-sm", className)}
			{...props}
		/>
	);
}

function ProgressValue({
	className,
	...props
}: React.ComponentProps<typeof ProgressPrimitive.Value>) {
	return (
		<ProgressPrimitive.Value
			data-slot="progress-value"
			className={cn(
				"ms-auto font-base text-foreground text-sm tabular-nums",
				className,
			)}
			{...props}
		/>
	);
}

export {
	Progress,
	ProgressIndicator,
	ProgressLabel,
	ProgressTrack,
	ProgressValue,
};
