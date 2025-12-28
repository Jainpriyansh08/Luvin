'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// ... imports

export async function createCapsule(title: string, description: string, coverImage?: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase.from('capsules').insert({
        owner_id: user.id,
        title,
        description,
        cover_image: coverImage
    }).select().single()

    if (error) throw new Error(error.message)
    revalidatePath('/')
    return data
}

export async function getCapsules() {
    const supabase = await createClient()
    const { data } = await supabase.from('capsules').select('*').order('created_at', { ascending: false })
    return data || []
}

export async function getCapsule(id: string) {
    const supabase = await createClient()
    const { data } = await supabase.from('capsules').select('*').eq('id', id).single()
    return data
}

export async function getProfile() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    // Fetch profile
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

    // Fetch stats
    const { count: capsuleCount } = await supabase.from('capsules').select('*', { count: 'exact', head: true }).eq('owner_id', user.id)
    const { count: memoryCount } = await supabase.from('memories').select('*', { count: 'exact', head: true }).eq('user_id', user.id)

    return {
        ...profile,
        stats: {
            capsules: capsuleCount || 0,
            memories: memoryCount || 0
        }
    }
}

export async function createMemory(formData: FormData) {
    const supabase = await createClient()

    // Get current user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const title = formData.get('title') as string
    const date = formData.get('date') as string
    const description = formData.get('description') as string
    const images = JSON.parse(formData.get('images') as string || '[]') as string[]
    const capsuleId = formData.get('capsuleId') as string // NEW

    const { error } = await supabase.from('memories').insert({
        user_id: user.id,
        title,
        date,
        description,
        images,
        capsule_id: capsuleId ? capsuleId : null // NEW
    })

    if (error) throw new Error(error.message)
    revalidatePath('/')
    revalidatePath(`/capsule/${capsuleId}`)
}

export async function updateMemory(id: string, formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const title = formData.get('title') as string
    const date = formData.get('date') as string
    const description = formData.get('description') as string
    const images = JSON.parse(formData.get('images') as string || '[]') as string[]
    // We don't update capsule_id usually, but could if needed.

    const { error } = await supabase.from('memories')
        .update({ title, date, description, images })
        .eq('id', id)
        .eq('user_id', user.id)

    if (error) throw new Error(error.message)
    revalidatePath('/')
    // We'd ideally need capsuleId to revalidate specific path efficiently but '/' covers home.
    // To cover detail page, we might need to fetch it or pass it. 
    // revalidatePath(`/capsule/${capsuleId}`) 
}

export async function getMemories(capsuleId?: string) {
    const supabase = await createClient()
    let query = supabase.from('memories').select('*').order('date', { ascending: true })

    if (capsuleId) {
        query = query.eq('capsule_id', capsuleId)
    }

    const { data } = await query
    return data || []
}

// Helper to get a signed upload URL (if we were doing client-side direct upload) 
// OR we can handle upload here. For simplicity in this demo, we'll assume the client 
// uploads to the bucket and sends us the public URL, OR we handle base64 here.
// ...
export async function deleteMemory(id: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase.from('memories')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

    if (error) throw new Error(error.message)
    revalidatePath('/')
    // We cannot easily revalidate dynamic capsule path here without fetching data,
    // but revalidating root usually clears cache for related router segments in simple apps.
    // Ideally we should know the capsuleId to revalidate specific path.
}

// Phase 3: Sharing & Nudges

export async function inviteUserToCapsule(capsuleId: string, email: string) {
    const supabase = await createClient()

    // 1. Find user by email
    // Note: This relies on profiles having email and being searchable. 
    // If RLS prevents this, we might need a secure function or just assume it works for this MVP.
    const { data: foundUser, error: searchError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .single()

    if (searchError || !foundUser) {
        throw new Error("User not found via email. Make sure they have signed up first.")
    }

    // 2. Add to capsule_members
    const { error: inviteError } = await supabase
        .from('capsule_members')
        .insert({
            capsule_id: capsuleId,
            user_id: foundUser.id,
            role: 'member'
        })

    if (inviteError) {
        if (inviteError.code === '23505') return; // Already a member, ignore
        throw new Error(inviteError.message)
    }
}

export async function sendNudge(capsuleId: string, type: 'mood' | 'text' | 'photo', content: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase.from('nudges').insert({
        capsule_id: capsuleId,
        sender_id: user.id,
        type,
        content
    })

    if (error) throw new Error(error.message)
    revalidatePath(`/capsule/${capsuleId}`)
}

export async function getNudges(capsuleId: string) {
    const supabase = await createClient()
    const { data } = await supabase
        .from('nudges')
        .select(`
            *,
            sender:sender_id(full_name, avatar_url)
        `)
        .eq('capsule_id', capsuleId)
        .order('created_at', { ascending: false })
        .limit(20)

    return data || []
}
