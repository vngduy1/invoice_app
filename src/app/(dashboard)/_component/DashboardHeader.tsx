import { auth } from "@/lib/auth";
import UserProfileDropDown from "./UserProfileDropDown";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default async function DashboardHeader() {
  const session = await auth();
  return (
    <header
      className="sticky top-0 h-14 w-full border-b 
    bg-white backdrop-blur-3xl flex items-center px-4"
    >
      <SidebarTrigger />
      <div>
        Welcome
        <span className="ml-2 font-semibold">
          <span>{session?.user?.firstName ?? "_"}</span>
          <span>{session?.user?.lastName ?? "_"}</span>
        </span>
      </div>

      <div className="ml-auto w-fit">
        <UserProfileDropDown isArrowUp={false} isFullName={false} />
      </div>
    </header>
  );
}
