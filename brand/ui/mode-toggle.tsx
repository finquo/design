"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./button";

export function ModeToggle({ className }: { className?: string }) {
	const [dark, setDark] = useState(false);

	useEffect(() => {
		const root = document.documentElement;
		const saved = localStorage.getItem("brand-theme");
		const isDark =
			saved === "dark" ||
			(!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
		root.classList.toggle("dark", isDark);
		setDark(isDark);
	}, []);

	const toggle = () => {
		const next = !dark;
		document.documentElement.classList.toggle("dark", next);
		localStorage.setItem("brand-theme", next ? "dark" : "light");
		setDark(next);
	};

	return (
		<Button
			type="button"
			variant="outline"
			size="icon-sm"
			onClick={toggle}
			aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
			className={className}
		>
			{dark ? <SunIcon /> : <MoonIcon />}
		</Button>
	);
}
