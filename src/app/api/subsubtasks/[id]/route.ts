import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, description, completed } = body

    const subsubtask = await prisma.subsubtask.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(completed !== undefined && { completed })
      }
    })

    return NextResponse.json(subsubtask)
  } catch (error) {
    console.error('Error updating subsubtask:', error)
    return NextResponse.json({ error: 'Failed to update subsubtask' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.subsubtask.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting subsubtask:', error)
    return NextResponse.json({ error: 'Failed to delete subsubtask' }, { status: 500 })
  }
}
