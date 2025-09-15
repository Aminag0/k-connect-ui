export const validateAttachments = (files: File[]) => {
  const errors: string[] = []
  
  if (files.length > 3) {
    errors.push('Maximum 3 files allowed')
  }
  
  let totalSize = 0
  for (const file of files) {
    if (file.size > 2 * 1024 * 1024) { // 2MB
      errors.push(`File ${file.name} exceeds 2MB limit`)
    }
    totalSize += file.size
  }
  
  if (totalSize > 5 * 1024 * 1024) { // 5MB total
    errors.push('Total file size exceeds 5MB limit')
  }
  
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  for (const file of files) {
    if (!allowedTypes.includes(file.type)) {
      errors.push(`File ${file.name} has unsupported type: ${file.type}`)
    }
  }
  
  return { isValid: errors.length === 0, errors }
}