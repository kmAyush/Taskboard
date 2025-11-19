import { NextResponse } from 'next/server'
import { readFileSync } from 'fs'
import { join } from 'path'

export async function GET() {
  try {
    // Path to the SQLite database file
    const dbPath = join(process.cwd(), 'prisma', 'dev.db')

    // Read the database file
    const dbFile = readFileSync(dbPath)

    // Return the file as a download
    return new NextResponse(dbFile, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="taskboard-export-${new Date().toISOString().split('T')[0]}.db"`,
      },
    })
  } catch (error) {
    console.error('Error exporting database:', error)
    return NextResponse.json(
      { error: 'Failed to export database' },
      { status: 500 }
    )
  }
}
