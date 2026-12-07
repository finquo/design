"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";
import { Button } from "#/ui/button";

const attachmentVariants = cva(
	"group/attachment relative flex w-fit min-w-0 max-w-full shrink-0 flex-wrap rounded-base border-2 border-border bg-background font-base text-foreground transition-colors focus-within:ring-2 focus-within:ring-black focus-within:ring-offset-2 has-[>a,>button]:hover:bg-secondary-background data-[state=idle]:border-dashed data-[state=error]:bg-black data-[state=error]:text-white",
	{
		variants: {
			variant: {
				default: "",
				main: "bg-main text-main-foreground data-[variant=main]:has-[>a,>button]:hover:bg-main",
				"main-muted":
					"bg-main/40 text-foreground data-[variant=main-muted]:has-[>a,>button]:hover:bg-main/40",
				"main-inverted":
					"w-full border-transparent bg-transparent text-foreground data-[variant=main-inverted]:hover:bg-main",
				"main-muted-inverted":
					"w-full border-transparent bg-transparent text-foreground data-[variant=main-muted-inverted]:hover:bg-main",
			},
			size: {
				default:
					"gap-2 text-sm has-data-[slot=attachment-media]:p-2 has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2",
				sm: "gap-2.5 text-xs has-data-[slot=attachment-media]:p-1.5 has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5",
				xs: "gap-1.5 text-xs has-data-[slot=attachment-media]:p-1 has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1",
			},
			orientation: {
				thumbnail: "!p-1.5 !pe-4 w-full min-w-40 max-sm:flex-wrap",
				horizontal: "min-w-40 items-center",
				vertical: "w-24 flex-col has-data-[slot=attachment-content]:w-30",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

function Attachment({
	className,
	state = "done",
	variant = "default",
	size = "default",
	orientation = "horizontal",
	...props
}: React.ComponentProps<"div"> &
	VariantProps<typeof attachmentVariants> & {
		state?: "idle" | "uploading" | "processing" | "error" | "done";
	}) {
	return (
		<div
			data-slot="attachment"
			data-state={state}
			data-variant={variant}
			data-size={size}
			data-orientation={orientation}
			className={cn(
				attachmentVariants({ variant, size, orientation }),
				className,
			)}
			{...props}
		/>
	);
}

const attachmentMediaVariants = cva(
	"relative flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden rounded-base border-2 border-border bg-secondary-background text-foreground group-data-[orientation=vertical]/attachment:w-full group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-7 group-data-[state=error]/attachment:text-black group-data-[orientation=vertical]/attachment:*:data-[slot=spinner]:size-6! [&_svg:not([class*='size-'])]:size-4 group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none",
	{
		variants: {
			variant: {
				icon: "",
				image:
					"opacity-60 group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100 *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover",
				thumbnail:
					"aspect-video h-min w-40 opacity-60 group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100 [&>[data-slot=badge]]:pointer-events-none [&>[data-slot=badge]]:absolute [&>[data-slot=badge]]:top-1 [&>[data-slot=badge]]:left-1 [&>[data-slot=badge]]:z-20 *:[img]:aspect-video *:[img]:w-full *:[img]:object-cover",
			},
		},
		defaultVariants: {
			variant: "icon",
		},
	},
);

function AttachmentMedia({
	className,
	variant = "icon",
	...props
}: React.ComponentProps<"div"> & VariantProps<typeof attachmentMediaVariants>) {
	return (
		<div
			data-slot="attachment-media"
			data-variant={variant}
			className={cn(attachmentMediaVariants({ variant }), className)}
			{...props}
		/>
	);
}

function AttachmentContent({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="attachment-content"
			className={cn(
				"flex min-w-0 max-w-full flex-1 flex-col gap-1 py-1 leading-tight group-data-[orientation=vertical]/attachment:px-1 group-data-[orientation=thumbnail]/attachment:max-sm:basis-full",
				className,
			)}
			{...props}
		/>
	);
}

function AttachmentTitle({
	className,
	...props
}: React.ComponentProps<"span">) {
	return (
		<span
			data-slot="attachment-title"
			className={cn(
				"block min-w-0 max-w-full truncate font-heading group-data-[state=processing]/attachment:animate-pulse group-data-[state=uploading]/attachment:animate-pulse",
				className,
			)}
			{...props}
		/>
	);
}

function AttachmentDescription({
	className,
	...props
}: React.ComponentProps<"span">) {
	return (
		<span
			data-slot="attachment-description"
			className={cn(
				"mt-0.5 block min-w-0 truncate text-xs group-data-[state=error]/attachment:text-white",
				"max-w-full text-balance",
				"group-data-[orientation=thumbnail]/attachment:mb-auto",
				className,
			)}
			{...props}
		/>
	);
}

function AttachmentActions({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="attachment-actions"
			className={cn(
				"relative z-20 flex shrink-0 items-center group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:top-3 group-data-[orientation=vertical]/attachment:right-3 group-data-[orientation=vertical]/attachment:gap-1",
				className,
			)}
			{...props}
		/>
	);
}

function AttachmentAction({
	className,
	variant,
	size = "icon",
	...props
}: React.ComponentProps<typeof Button>) {
	return (
		<Button
			data-slot="attachment-action"
			variant={variant ?? "neutral"}
			size={size}
			className={cn(
				"size-6 border-0 bg-transparent text-inherit shadow-none! hover:translate-x-0! hover:translate-y-0!",
				className,
			)}
			{...props}
		/>
	);
}

function AttachmentTrigger({
	className,
	render,
	type,
	...props
}: useRender.ComponentProps<"button">) {
	return useRender({
		defaultTagName: "button",
		props: mergeProps<"button">(
			{
				type: render ? type : (type ?? "button"),
				className: cn("absolute inset-0 z-10 outline-none", className),
			},
			props,
		),
		render,
		state: {
			slot: "attachment-trigger",
		},
	});
}

export {
	Attachment,
	AttachmentAction,
	AttachmentActions,
	AttachmentContent,
	AttachmentDescription,
	AttachmentMedia,
	AttachmentTitle,
	AttachmentTrigger,
};
