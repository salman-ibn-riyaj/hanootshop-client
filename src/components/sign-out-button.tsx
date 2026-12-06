"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useCartStore } from "@/store/cart-store";

export function SignOutButton({
  className = "",
  onClick,
}: Readonly<{ className?: string; onClick?: () => void }>) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearCart = useCartStore((state) => state.clear);

  async function signOut() {
    const result = await authClient.signOut();
    if (result.error) {
      window.alert(result.error.message ?? "Unable to sign out. Please try again.");
      return;
    }
    clearCart();
    localStorage.removeItem("hanoot-guest-cart");
    queryClient.clear();
    router.replace("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        void signOut();
      }}
      className={className}
    >
      Sign out
    </button>
  );
}
