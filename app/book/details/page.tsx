import type { Metadata } from "next";
import Details from "./Details";
export const metadata: Metadata = { title: "Event details" };
export default function Page() { return <Details />; }
