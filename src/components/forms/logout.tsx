import { useAuthStore } from "@/stores/use-auth.store";
import { SignOutIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router";

const Logout = () => {
  const { logOut } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logOut();
      navigate("/sign-in");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <p
      onClick={handleLogout}
      className="flex items-center p-2 gap-2 text-[13px] transition-smooth cursor-pointer hover:bg-destructive hover:text-white"
    >
      <SignOutIcon className="size-4" />
      Logout
    </p>
  );
};
export default Logout;
