import { redirect } from 'next/navigation'

export default function AdminModalPage() {
  redirect('/admin/site-settings?section=popup')
}
