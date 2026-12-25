export function isStaff(id: number) {
  return id === 1 || id === 2
}

export function isFixedGrade(id: number) {
  return isStaff(id) || id === 3
}
