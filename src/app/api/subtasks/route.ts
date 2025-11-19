import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, taskId } = body

    const subtask = await prisma.subtask.create({
      data: {
        title,
        description,
        taskId
      },
      include: {
        subsubtasks: true
      }
    })

    return NextResponse.json(subtask)
  } catch (error) {
    console.error('Error creating subtask:', error)
    return NextResponse.json({ error: 'Failed to create subtask' }, { status: 500 })
  }
}
