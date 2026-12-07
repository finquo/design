"use client";

import { Tooltip as TooltipPrimitive } from "@animate-ui/react/primitives/base-ui/tooltip";
import { cn } from "cn";
import type * as React from "react";

function TooltipProvider({
	delay = 0,
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
	return (
		<TooltipPrimitive.Provider
			data-slot="tooltip-provider"
			delay={delay}
			{...props}
		/>
	);
}

function Tooltip({
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
	return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger({
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
	return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
	className,
	side = "top",
	sideOffset = 4,
	align = "center",
	alignOffset = 0,
	children,
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Popup> &
	Pick<
		React.ComponentProps<typeof TooltipPrimitive.Positioner>,
		"align" | "alignOffset" | "side" | "sideOffset"
	>) {
	return (
		<TooltipPrimitive.Portal>
			<TooltipPrimitive.Positioner
				align={align}
				alignOffset={alignOffset}
				side={side}
				sideOffset={sideOffset}
				className="isolate z-50"
			>
				<TooltipPrimitive.Popup
					data-slot="tooltip-content"
					className={cn(
						"z-50 origin-(--transform-origin) rounded-base border-2 border-border bg-secondary-background px-3 py-1.5 font-base text-foreground text-sm",
						className,
					)}
					{...props}
				>
					{children}
					<TooltipPrimitive.Arrow className="relative block h-1.5 w-3 overflow-clip before:absolute before:bottom-0 before:left-1/2 before:size-[calc(6px*sqrt(2))] before:rounded-[2px] before:border-2 before:border-border before:bg-secondary-background before:content-[''] data-[side=bottom]:top-[-6px] data-[side=left]:right-[-9px] data-[side=top]:bottom-[-6px] data-[side=right]:left-[-9px] data-[side=left]:rotate-90 data-[side=right]:-rotate-90 data-[side=top]:rotate-180 before:[transform:translate(-50%,50%)_rotate(45deg)]" />
				</TooltipPrimitive.Popup>
			</TooltipPrimitive.Positioner>
		</TooltipPrimitive.Portal>
	);
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
