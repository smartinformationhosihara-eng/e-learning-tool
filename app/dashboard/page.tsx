import { createClient } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

interface Lesson {
  id: string;
  title: string;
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

export default async function DashboardPage() {
  const supabase = await createClient();
  
  // ログインユーザーの情報を取得
  const { data: { user } } = await supabase.auth.getUser();

  let courses: Course[] = [];
  let completedLessonIds = new Set<string>();

  if (user) {
    // ユーザーの進捗を取得
    const { data: progressData } = await supabase
      .from('user_progress')
      .select('lesson_id, is_completed')
      .eq('user_id', user.id);
    
    if (progressData) {
      completedLessonIds = new Set(
        progressData
          .filter(p => p.is_completed)
          .map(p => p.lesson_id)
      );
    }

    // コースとレッスンの情報を取得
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
            order_index
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (courseData) {
      courses = courseData as Course[];
    }
  } else {
    // 未ログインの場合は公開コースを取得
    const { data: publicCourses } = await supabase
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
            order_index
          )
        )
      `)
      .order('created_at', { ascending: false });
    
    if (publicCourses) {
      courses = publicCourses as Course[];
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">マイダッシュボード</h1>
      
      {user ? (
        <div className="mb-8 p-6 bg-blue-50 rounded-lg border border-blue-100">
          <h2 className="text-xl font-bold mb-4">学習の進捗状況</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((course) => {
              const lessons = course.modules.flatMap(m => m.lessons);
              const completed = lessons.filter(l => completedLessonIds.has(l.id)).length;
              const percent = lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0;

              return (
                <div key={course.id} className="bg-white p-4 rounded shadow-sm border">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold">{course.title}</span>
                    <span className="text-sm text-blue-600">{percent}% 完了</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
          {courses.length === 0 && <p className="text-gray-500">登録されているコースがありません。</p>}
        </div>
      ) : (
        <div className="mb-8 p-6 bg-yellow-50 rounded-lg border border-yellow-100">
          <h2 className="text-xl font-bold mb-2">学習を始めるためにログインしてください</h2>
          <p className="text-gray-600 mb-4">ログインすることで、あなたの進捗を保存し、続きから学習できるようになります。</p>
          <a href="/login" className="text-blue-600 font-bold hover:underline">ログインはこちら</a>
        </div>
      )}

      <h2 className="text-2xl font-bold mb-6">コース一覧</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div key={course.id} className="border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
            <h2 className="text-xl font-bold mb-2">{course.title}</h2>
            <p className="text-gray-600 mb-4 line-clamp-2">{course.description}</p>
            <a 
              href={`/courses/${course.id}`}
              className="text-blue-600 font-semibold hover:underline"
            >
              学習を始める →
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}