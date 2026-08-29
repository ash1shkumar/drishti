import { redirectIfAuthenticated } from "@/lib/auth";
import { LoginPage } from "@/components/auth/LoginPage";

export default async function Page() {
  await redirectIfAuthenticated();
  return <LoginPage />;
}
