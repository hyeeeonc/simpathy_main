import prisma from '@/libs/prisma'
import { cache } from 'react'
import type {} from 'react/canary'
import {
  defaultSiteContent,
  noticeKeys,
  noticeMaxLength,
  socialKeys,
  type SiteContent,
} from './siteSettingsDefaults'

export const contentSettingKey = 'site-content'

export const getSiteSetting = cache(async (setting_key: string) => {
  const setting = await prisma.site_setting.findUnique({ where: { setting_key } })
  return setting?.value
})

export const getSiteContent = cache(async () => {
  const stored = await getSiteSetting(contentSettingKey)
  if (!isRecord(stored) || !isRecord(stored.notices)) return defaultSiteContent
  // Older settings may predate a notice. Only fill missing fields when reading.
  return parseSiteContent({
    ...stored,
    notices: { ...defaultSiteContent.notices, ...stored.notices },
  }) ?? defaultSiteContent
})

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseSiteContent(value: unknown): SiteContent | null {
  if (!isRecord(value) || !isRecord(value.notices) || !isRecord(value.social)) return null
  const notices = { ...defaultSiteContent.notices }
  const social = { ...defaultSiteContent.social }
  for (const key of noticeKeys) {
    const text = value.notices[key]
    if (typeof text !== 'string' || text.length > noticeMaxLength) return null
    notices[key] = text.trim()
  }
  for (const key of socialKeys) {
    const link = value.social[key]
    if (!isRecord(link) || typeof link.enabled !== 'boolean' || typeof link.url !== 'string') {
      return null
    }
    const url = link.url.trim()
    if (url || link.enabled) {
      try {
        const parsed = new URL(url)
        if (url.length > 1000 || !['https:', 'http:'].includes(parsed.protocol) ||
            parsed.username || parsed.password) return null
      } catch {
        return null
      }
    }
    social[key] = { enabled: link.enabled, url }
  }
  return { notices, social }
}

export async function saveSiteSetting(setting_key: string, value: SiteContent | string[]) {
  await prisma.site_setting.upsert({
    where: { setting_key },
    create: { setting_key, value },
    update: { value },
  })
}
