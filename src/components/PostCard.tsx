import type { Post } from '../types'
import { supabase } from '../lib/supabase'

interface Props {
  post: Post
  currentUserId: string
  onDelete: (id: string) => void
}

export default function PostCard({ post, currentUserId, onDelete }: Props) {
  const profile = post.profiles
  const initials = (profile?.display_name ?? profile?.username ?? '?')[0].toUpperCase()
  const date = new Date(post.created_at).toLocaleDateString('ja-JP', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })

  const handleDelete = async () => {
    await supabase.from('posts').delete().eq('id', post.id)
    onDelete(post.id)
  }

  return (
    <div className="post-card">
      <div className="post-avatar">{initials}</div>
      <div className="post-body">
        <div className="post-header">
          <span className="post-display-name">{profile?.display_name ?? profile?.username}</span>
          <span className="post-username">@{profile?.username}</span>
          <span className="post-date">{date}</span>
          {currentUserId === post.user_id && (
            <button className="post-delete" onClick={handleDelete}>✕</button>
          )}
        </div>
        <p className="post-content">{post.content}</p>
      </div>
    </div>
  )
}
