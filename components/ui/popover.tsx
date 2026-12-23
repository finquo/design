"use client";

import { Popover as PopoverPrimitive } from "@animate-ui/react/primitives/base-ui/popover";
import { cn } from "cn";
import * as React from "react";

function Popover({
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
	return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
	return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
	className,
	align = "center",
	alignOffset = 0,
	side = "bottom",
	sideOffset = 4,
	container,
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Popup> &
	Pick<
		React.ComponentProps<typeof PopoverPrimitive.Positioner>,
		"align" | "alignOffset" | "side" | "sideOffset"
	> &
	Pick<React.ComponentProps<typeof PopoverPrimitive.Portal>, "container">) {
	const [portalHost, setPortalHost] = React.useState<HTMLElement | undefined>(
		undefined,
	);
	const markerRef = React.useRef<HTMLSpanElement | null>(null);

	React.useLayoutEffect(() => {
		if (container !== undefined) return;
		const host =
			markerRef.current?.closest<HTMLElement>(
				'[data-slot="drawer-content"], [data-slot="dialog-content"]',
			) ?? undefined;
		setPortalHost(host);
	}, [container]);

	return (
		<>
			<span ref={markerRef} className="hidden" aria-hidden="true" />
			<PopoverPrimitive.Portal container={container ?? portalHost}>
				<PopoverPrimitive.Positioner
					align={align}
					alignOffset={alignOffset}
					side={side}
					sideOffset={sideOffset}
					className="isolate z-50"
				>
					<PopoverPrimitive.Popup
						data-slot="popover-content"
						className={cn(
							"pointer-events-auto z-50 flex w-72 origin-(--transform-origin) flex-col gap-4 rounded-base border-2 border-border bg-background p-4 text-foreground outline-none",
							className,
						)}
						{...props}
					/>
				</PopoverPrimitive.Positioner>
			</PopoverPrimitive.Portal>
		</>
	);
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="popover-header"
			className={cn("flex flex-col gap-1", className)}
			{...props}
		/>
	);
}

function PopoverTitle({
	className,
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Title>) {
	return (
		<PopoverPrimitive.Title
			data-slot="popover-title"
			className={cn("font-heading leading-none", className)}
			{...props}
		/>
	);
}

function PopoverDescription({
	className,
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Description>) {
	return (
		<PopoverPrimitive.Description
			data-slot="popover-description"
			className={cn("font-base text-foreground text-sm", className)}
			{...props}
		/>
	);
}

export {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
};
