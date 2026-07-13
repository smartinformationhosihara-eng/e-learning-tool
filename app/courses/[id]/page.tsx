import { createClient } from "@/lib/supabase";
import { notFound } from "next/navigation";

interface Lesson {
  id: string;
  title: string;
  content: string | null;
  video_url: string | null;
  order_index: number;
}

interface Module {
  id: string;
  title: string;
  order_index: number;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  category: string | null;
  modules: Module[];
}

export default async function CourseDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  
  // コースとレッスンの進捗状況を取得
  const { data: courseData } = await supabase
    .from('courses')
    .select(`
      *,
      modules (
        id,
        title,
        order_index,
        lessons (
          id,
          title,
          content,
          video_url,
          order_index
        )
      )
    `)
    .eq('id', params.id)
    .order('order_index', { ascending: true })
    .single();

  const course = courseData as Course | null;

  if (!course) {
    return notFound();
  }

  // 進捗の計算
  const allLessons = course.modules.flatMap(m => m.lessons);
  const totalLessons = allLessons.length;
  
  // 現在のユーザーの進捗を取得（ログインしている場合）
  let completedCount = 0;
  const { data: progress } = await supabase
    .from('user_progress')
    .select('id')
    .in('lesson_id', allLessons.map(l => l.id))
    .eq('is_completed', true);

  if (progress) {
    completedCount = progress.length;
  }

  const progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
      <p className="text-gray-600 mb-8">{course.description}</p>
      
      {/* 進捗バー */}
      {totalLessons > 0 && (
        <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-bold">進捗状況</span>
            <span className="text-sm font-bold">{progressPercentage}% 完了</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div 
              className="bg-blue-600 h-4 rounded-full transition-all duration-500" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold mb-4">学習内容</h2>
          {course.modules.map((module) => (
            <div key={module.id} className="mb-8">
              <h3 className="text-xl font-bold mb-4 text-blue-600">{module.title}</h3>
              <ul className="space-y-2">
                {module.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <a 
                      href={`/courses/${course.id}/lesson/${lesson.id}`}
                      className="block p-3 border rounded hover:bg-gray-50 transition-colors"
                    >
                      {lesson.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="bg-gray-50 p-6 rounded-lg h-fit">
          <h3 className="font-bold mb-2">コース情報</h3>
          <p className="text-sm text-gray-600">カテゴリ: {course.category}</p>
          <p className="mt-4 text-sm text-gray-500">
            このコースを修了することで、目標を達成するための基礎知識を習得できます。
          </p>
        </div>
      </div>
    </div>
  );
}