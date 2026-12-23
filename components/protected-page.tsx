"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
export function ProtectedPage({children,roles}:{children:ReactNode;roles?:string[]}){
 const {user,isPending}=useAuth();const router=useRouter();
 useEffect(()=>{if(!isPending&&!user)router.replace(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);else if(!isPending&&user&&roles&&!roles.includes(user.role??"buyer"))router.replace("/unauthorized");},[isPending,user,roles,router]);
 if(isPending||!user)return <div className="pm-shell min-h-[55vh] py-16"><div className="h-56 animate-pulse rounded-2xl bg-[#e9ede5]"/></div>;
 return <>{children}</>;
}
