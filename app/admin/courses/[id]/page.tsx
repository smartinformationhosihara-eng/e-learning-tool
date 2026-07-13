import { createClient } from "@/lib/supabase";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

export default async function CourseContentPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  
  const { data: course } = await supabase
    .from('courses')
    .select(`
      title,
      modules (
        id,
        title,
        order_index
      )
    `)
    .eq('id', params.id)
    .single();

  if (!course) {
    return notFound();
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">{course.title} のコンテンツ管理</h1>
      
      <div className="mb-8 p-6 bg-gray-50 rounded-lg border">
        <h2 className="text-xl font-bold mb-4">新規モジュールの追加</h2>
        <form action={async (formData) => {
          "use server";
          const title = formData.get("title") as string;
          const order = parseInt(formData.get("order") as string);
          
          const { error } = await supabase.from('modules').insert({
            course_id: params.id,
            title,
            order_index: order,
          });
          
          if (error) {
            console.error(error);
            return;
          }
          redirect("/admin/courses/" + params.id);
        }} className="grid gap-4 max-w-xl">
          <div className="space-y-1">
            <label className="block text-sm font-medium">モジュールタイトル</label>
            <input name="title" required className="w-full p-2 border rounded" />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">順序</label>
            <input name="order" type="number" required className="w-full p-2 border rounded" />
          </div>
          <Button type="submit">モジュールを登録</Button>
        </form>
      </div>

      <div className="mb-8 p-6 bg-blue-50 rounded-lg border border-blue-100">
        <h2 className="text-xl font-bold mb-4">レッスンを追加</h2>
        <form action={async (formData) => {
          "use server";
          const title = formData.get("title") as string;
          const content = formData.get("content") as string;
          const video_url = formData.get("video_url") as string;
          const module_id = formData.get("module_id") as string;
          const order = parseInt(formData.get("order") as string);
          
          const { error } = await supabase.from('lessons').insert({
            module_id,
            title,
            content,
            video_url,
            order_index: order,
          });
          
          if (error) {
            console.error(error);
            return;
          }
          redirect("/admin/courses/" + params.id);
        }} className="grid gap-4 max-w-xl">
          <div className="space-y-1">
            <label className="block text-sm font-medium">レッスンタイトル</label>
            <input name="title" required className="w-full p-2 border rounded" />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">レッスン内容</label>
            <textarea name="content" className="w-full p-2 border rounded" rows={3} />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">動画URL (任意)</label>
            <input name="video_url" className="w-full p-2 border rounded" />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">所属モジュール</label>
            <select name="module_id" required className="w-full p-2 border rounded">
              {course.modules.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium">順序</label>
            <input name="order" type="number" required className="w-full p-2 border rounded" />
          </div>
          <Button type="submit">レッスンを登録</Button>
        </form>
      </div>
    </div>
  );
}