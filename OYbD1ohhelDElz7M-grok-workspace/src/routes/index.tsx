import { createFileRoute } from "@tanstack/react-router";
import { HomeScreen } from "@/components/app";

export const Route = createFileRoute("/")({ component: HomeScreen });
