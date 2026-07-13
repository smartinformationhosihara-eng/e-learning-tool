import { createClient } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

export default async function AdminCoursesPage() {
  const supabase = await createClient();
  
  const { data: courses, error: fetchError } = await supabase.from('courses').select('*').order('created_at', { ascending: false });

  if (fetchError) {
    return <div className="p-8 text-center">エラーが発生しました: {fetchError.message}</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">コース管理</h1>
      
      <div className="mb-8 p-6 bg-gray-50 rounded-lg border">
        <h2 className="text-xl font-bold mb-4">新規コース追加</h2>
        <form action={async (formData) => {
          "use server";
          const title = formData.get("title") as string;
          const description = formData.get("description") as string;
          const thumbnail_url = formData.get("thumbnail_url") as string;
          const category = formData.get("category") as string;
          
          const { error } = await supabase.from('courses').insert({
            title,
            description,
            thumbnail_url,
            category,
          });
          
          if (error) {
            console.error(error);
            return;
          }
          redirect("/admin/courses");
        }} className="grid gap-4 max-w-xl">
          <div className="space-y-1">
            <label className="block text-sm font-medium">タイトル</label>
            <input name="title" required className="w-full p-2 border rounded" />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">説明</label>
            <textarea name="description" className="w-full p-2 border rounded" rows={3} />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">サムネイルURL</label>
            <input name="thumbnail_url" className="w-full p-2 border rounded" />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">カテゴリ</label>
            <input name="category" className="w-full p-2 border rounded" />
          </div>
          <Button type="submit">コースを登録</Button>
        </form>
      </div>
    </div>
  );
}