import { redirect } from "next/navigation";

/** Public /admin entry removed — use configured ops route with real auth in production */
export default function AdminRemovedPage() {
  redirect("/forbidden");
}
