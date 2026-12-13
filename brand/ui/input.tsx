import { cn } from "cn";
import type * as React from "react";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
	return (
		<input
			type={type}
			data-slot="input"
			className={cn(
				"flex h-10 w-full rounded-brand-sm border border-brand-line-2 bg-brand-paper px-3 py-2 text-brand-ink text-sm outline-none transition-colors placeholder:text-brand-muted focus-visible:border-brand-primary focus-visible:ring-2 focus-visible:ring-brand-primary/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-500",
				className,
			)}
			{...props}
		/>
	);
}

export { Input };
