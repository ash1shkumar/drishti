import { redirectIfAuthenticated } from "@/lib/auth";
import { LandingPage } from "@/components/auth/LandingPage";

export default async function Page() {
  await redirectIfAuthenticated();
  
  return <LandingPage />;
}
