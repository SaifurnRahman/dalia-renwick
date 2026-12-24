import type { Metadata } from "next";
import Proposal from "./Proposal";
export const metadata: Metadata = { title: "Proposal" };
export default function Page() { return <Proposal />; }
