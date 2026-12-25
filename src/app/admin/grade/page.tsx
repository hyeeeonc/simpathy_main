import Link from 'next/link'
import AdminPageLayout from '@/containers/admin/AdminPageLayout'
import GradeSettings from '@/containers/admin/grade/GradeSettings'
import getCurrentUser from '@/services/getCurrentUser'
import { getGrades } from '@/services/grades'

export default async function GradeSettingsPage() {
  const user = await getCurrentUser()
  if (user?.grade_id !== 1) return <p className="my-12 text-center">운영자만 접근할 수 있습니다.</p>

  return (
    <AdminPageLayout title="회원 등급 관리" actions={
      <Link href="/mypage" className="text-sm font-medium text-gray-700 hover:underline">마이페이지로</Link>
    }>
      <GradeSettings grades={await getGrades()} />
    </AdminPageLayout>
  )
}
