import { safeHtml } from '@/services/richText'
import { createHash } from 'crypto'
import prisma from '@/libs/prisma'
import MainModal from '../modal/MainModal'

async function LandingModal({ userId }: { userId: string }) {
  const modal = await prisma.modal.findUnique({
    where: { modal_id: 1, modal_endtime: { gt: new Date() } },
  })

  if (!modal) return null

  // A changed notice must be visible even if the previous one was dismissed.
  const version = createHash('sha256')
    .update(JSON.stringify([userId, modal.modal_contents, modal.modal_endtime]))
    .digest('hex')
  return <MainModal key={version} modal={{ ...modal, modal_contents: safeHtml(modal.modal_contents) }} version={version} />
}

export default LandingModal
