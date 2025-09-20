import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const fetchUser = async () => {
    const res = await fetch("http://localhost:5000/api/me", {
      credentials: "include",
    });

    if (res.status === 401) return null;
    if (!res.ok) throw new Error(`Failed to fetch user: ${res.statusText}`);

    const data = await res.json();
    return data.user; // important
  };

  const { data: user, isLoading } = useQuery({
    queryKey: ["user"],
    queryFn: fetchUser,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
