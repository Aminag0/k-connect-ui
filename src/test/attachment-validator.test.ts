import { describe, it, expect } from 'vitest'
import { validateAttachments } from '@/lib/attachmentValidator'

describe('Attachment Validator', () => {
  it('allows valid files within limits', () => {
    const files = [
      new File(['content'], 'test1.pdf', { type: 'application/pdf' }),
      new File(['content'], 'test2.jpg', { type: 'image/jpeg' }),
    ]
    
    const result = validateAttachments(files)
    expect(result.isValid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('rejects more than 3 files', () => {
    const files = [
      new File(['content'], 'test1.pdf', { type: 'application/pdf' }),
      new File(['content'], 'test2.jpg', { type: 'image/jpeg' }),
      new File(['content'], 'test3.png', { type: 'image/png' }),
      new File(['content'], 'test4.webp', { type: 'image/webp' }),
    ]
    
    const result = validateAttachments(files)
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Maximum 3 files allowed')
  })

  it('rejects files larger than 2MB', () => {
    const largeFile = new File([new ArrayBuffer(3 * 1024 * 1024)], 'large.pdf', { type: 'application/pdf' })
    
    const result = validateAttachments([largeFile])
    expect(result.isValid).toBe(false)
    expect(result.errors.some(e => e.includes('exceeds 2MB limit'))).toBe(true)
  })

  it('rejects total size over 5MB', () => {
    const file1 = new File([new ArrayBuffer(3 * 1024 * 1024)], 'file1.pdf', { type: 'application/pdf' })
    const file2 = new File([new ArrayBuffer(3 * 1024 * 1024)], 'file2.pdf', { type: 'application/pdf' })
    
    const result = validateAttachments([file1, file2])
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Total file size exceeds 5MB limit')
  })

  it('rejects unsupported file types', () => {
    const txtFile = new File(['content'], 'test.txt', { type: 'text/plain' })
    
    const result = validateAttachments([txtFile])
    expect(result.isValid).toBe(false)
    expect(result.errors.some(e => e.includes('unsupported type'))).toBe(true)
  })
})