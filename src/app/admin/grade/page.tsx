import Link from 'next/link'
import GradeSettings from '@/containers/admin/grade/GradeSettings'
import getCurrentUser from '@/services/getCurrentUser'
import { getGrades } from '@/services/grades'

export default async function GradeSettingsPage() {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return <p className="my-12 text-center">운영자만 접근할 수 있습니다.</p>

  return (
    <main className="mx-auto my-12 max-w-4xl space-y-6">
      <Link href="/mypage" className="text-sm underline">마이페이지로</Link>
      <h1 className="text-3xl font-bold">회원 등급 관리</h1>
      <GradeSettings grades={await getGrades()} />
    </main>
  )
}
