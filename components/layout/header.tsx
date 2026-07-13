import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

export default async function Header() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white px-8 py-4 flex justify-between items-center">
      <div className="flex items-center gap-8">
        <Link href="/dashboard" className="text-xl font-bold text-blue-600">
          e-learning
        </Link>
        <nav className="hidden md:flex gap-4 text-sm font-medium">
          <Link href="/dashboard">ダッシュボード</Link>
          <Link href="/admin/courses">コース管理</Link>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">{user.email}</span>
            <Button variant="ghost" onClick={() => {
              // 実際にはServer Actionでログアウト処理を行う
              window.location.href = "/login";
            }}>
              ログアウト
            </Button>
          </div>
        ) : (
          <Link href="/login">
            <Button>ログイン</Button>
          </Link>
        )}
      </div>
    </header>
  );
}