import { NextRequest, NextResponse } from 'next/server'
import { readFile, stat } from 'fs/promises'
import path from 'path'

// MIME type mapping
const mimeTypes: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const filePath = params.path.join('/')

    // Prevent directory traversal attacks
    if (filePath.includes('..') || filePath.includes('~')) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
    }

    // Construct the full path to the file
    // In production (Docker), uploads are at /app/public/uploads
    // In development, they're at ./public/uploads
    const uploadsDir = process.env.NODE_ENV === 'production'
      ? '/app/public/uploads'
      : path.join(process.cwd(), 'public', 'uploads')

    const fullPath = path.join(uploadsDir, filePath)

    // Verify the file exists
    try {
      await stat(fullPath)
    } catch {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    // Read the file
    const fileBuffer = await readFile(fullPath)

    // Determine content type
    const ext = path.extname(filePath).toLowerCase()
    const contentType = mimeTypes[ext] || 'application/octet-stream'

    // Return the file with appropriate headers
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    console.error('Error serving file:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
