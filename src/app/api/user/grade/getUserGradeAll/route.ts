import { getGrades } from '@/services/grades'

export async function GET() {
  const grades = await getGrades()
  return Response.json(grades.map(({ grade_id, grade_name }) => ({ grade_id, grade_name })))
}

export const dynamic = 'force-dynamic'
