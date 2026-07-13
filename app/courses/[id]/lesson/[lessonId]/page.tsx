import { createClient } from "@/lib/supabase";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

interface Lesson {
  id: string;
  title: string;
  content: string | null;
  video_url: string | null;
}

export default async function LessonPage({ params }: { params: { id: string; lessonId: string } }) {
  const supabase = await createClient();
  
  const { data: lesson } = await supabase
    .from('lessons')
    .select(`
      *,
      modules (
        title
      )
    `)
    .eq('id', params.lessonId)
    .single();

  if (!lesson) {
    return notFound();
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <nav className="mb-4 text-sm text-gray-500">
        コース {'>'} {lesson.modules?.title || "レッスン"}
      </nav>
      <h1 className="text-3xl md:text-4xl font-bold mb-8">{lesson.title}</h1>

      <div className="space-y-8">
        {lesson.video_url && (
          <div className="aspect-video w-full bg-black rounded-xl overflow-hidden shadow-lg">
            <iframe 
              src={lesson.video_url} 
              className="w-full h-full"
              allowFullScreen
              title="Lesson Video"
            ></iframe>
          </div>
        )}

        <div className="prose prose-slate max-w-none prose-headings:text-blue-600">
          {lesson.content || <p className="text-gray-400">このレッスンにはコンテンツが含まれていません。</p>}
        </div>

        <div className="mt-12 p-8 bg-blue-50 rounded-2xl border border-blue-100 shadow-sm">
          <h3 className="text-xl font-bold mb-4 text-blue-900">学習の完了</h3>
          <p className="text-blue-800 mb-6">このレッスンの内容を理解しましたか？完了ボタンを押すと進捗が保存されます。</p>
          <form action={async (formData) => {
            "use server";
            const supabaseClient = await createClient();
            const lessonId = formData.get("lessonId") as string;
            const userId = (await supabaseClient.auth.getUser()).data.user?.id;

            if (!userId) return;

            const { error } = await supabaseClient
              .from('user_progress')
              .upsert({
                user_id: userId,
                lesson_id: lessonId,
                is_completed: true,
                completed_at: new Date().toISOString(),
              });

            if (error) {
              console.error(error);
              return;
            }
            redirect(`/courses/${params.id}`);
          }} className="flex justify-start">
            <input type="hidden" name="lessonId" value={lesson.id} />
            <Button type="submit" size="lg" className="bg-blue-600 hover:bg-blue-700">
              完了として進捗を保存
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}