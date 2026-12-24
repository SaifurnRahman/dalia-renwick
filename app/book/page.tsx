import type { Metadata } from "next";
import Book from "./Book";
export const metadata: Metadata = { title: "Pick a date and see the price" };
export default function Page() { return <Book />; }
