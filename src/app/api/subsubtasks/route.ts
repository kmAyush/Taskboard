import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, subtaskId } = body

    const subsubtask = await prisma.subsubtask.create({
      data: {
        title,
        description,
        subtaskId
      }
    })

    return NextResponse.json(subsubtask)
  } catch (error) {
    console.error('Error creating subsubtask:', error)
    return NextResponse.json({ error: 'Failed to create subsubtask' }, { status: 500 })
  }
}
