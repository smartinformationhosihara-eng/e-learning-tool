import { createClient } from "@/lib/supabase";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const supabase = await createClient();
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-6 text-center">ログイン</h1>
        <form action={async (formData) => {
          "use server";
          const email = formData.get("email") as string;
          const password = formData.get("password") as string;
          
          const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          
          if (error) {
            // In a production app, you would handle this error more gracefully
            // (e.g., showing a message on the page)
            console.error(error);
            return redirect("/login?error=" + error.message);
          }
          redirect("/dashboard");
        }} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium">メールアドレス</label>
            <input name="email" type="email" required className="w-full p-2 border rounded" placeholder="example@mail.com" />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">パスワード</label>
            <input name="password" type="password" required className="w-full p-2 border rounded" />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition-colors">
            ログイン
          </button>
        </form>
      </div>
    </div>
  );
}