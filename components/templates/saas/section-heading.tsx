import { cn } from "cn";

// Stroke is painted under the fill, so only half of it shows as an outline.
export function Eyebrow({
	children,
	className,
}: {
	children: React.ReactNode;
	className?: string;
}) {
	return (
		<p
			className={cn(
				"font-heading text-chart-3 text-lg uppercase tracking-[0.12em] [-webkit-text-stroke:2.5px_var(--border)] [paint-order:stroke_fill]",
				className,
			)}
		>
			{children}
		</p>
	);
}

export default function SectionHeading({
	eyebrow,
	title,
	description,
	align = "center",
	className,
}: {
	eyebrow: string;
	title: React.ReactNode;
	description?: React.ReactNode;
	align?: "center" | "left";
	className?: string;
}) {
	return (
		<div
			className={cn(
				"mb-14 flex max-w-2xl flex-col gap-4",
				align === "center" ? "mx-auto items-center text-center" : "items-start",
				className,
			)}
		>
			<Eyebrow>{eyebrow}</Eyebrow>
			<h2 className="text-balance font-heading text-4xl leading-tight sm:text-5xl">
				{title}
			</h2>
			{description && <p className="font-base text-lg">{description}</p>}
		</div>
	);
}
