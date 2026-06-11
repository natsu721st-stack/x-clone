import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Post, Profile } from '../types'
import PostCard from './PostCard'

interface Props {
  currentUserId: string
  profile: Profile | null
  onLogout: () => void
}

export default function Feed({ currentUserId, profile, onLogout }: Props) {
  const [posts, setPosts] = useState<Post[]>([])
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)

  const fetchPosts = async () => {
    const { data } = await supabase
      .from('posts')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false })
      .limit(50)
    if (data) setPosts(data as Post[])
  }

  useEffect(() => {
    fetchPosts()

    const channel = supabase
      .channel('posts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, fetchPosts)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    setPosting(true)
    await supabase.from('posts').insert({ user_id: currentUserId, content: content.trim() })
    setContent('')
    setPosting(false)
  }

  const handleDelete = (id: string) => setPosts(prev => prev.filter(p => p.id !== id))

  const remaining = 280 - content.length

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">✕</div>
        <nav className="sidebar-nav">
          <a className="nav-item active">🏠 ホーム</a>
        </nav>
        <div className="sidebar-profile">
          <div className="sidebar-avatar">{(profile?.display_name ?? profile?.username ?? '?')[0].toUpperCase()}</div>
          <div className="sidebar-user">
            <span className="sidebar-display">{profile?.display_name ?? profile?.username}</span>
            <span className="sidebar-username">@{profile?.username}</span>
          </div>
          <button className="logout-btn" onClick={onLogout} title="ログアウト">→</button>
        </div>
      </aside>

      <main className="main">
        <header className="main-header">
          <h2>ホーム</h2>
        </header>

        <form className="compose" onSubmit={handlePost}>
          <div className="compose-avatar">{(profile?.display_name ?? profile?.username ?? '?')[0].toUpperCase()}</div>
          <div className="compose-right">
            <textarea
              placeholder="いまどうしてる？"
              value={content}
              onChange={e => setContent(e.target.value)}
              maxLength={280}
              rows={3}
            />
            <div className="compose-footer">
              <span className={`char-count ${remaining < 20 ? 'warn' : ''}`}>{remaining}</span>
              <button type="submit" disabled={posting || !content.trim()}>
                {posting ? '投稿中...' : '投稿する'}
              </button>
            </div>
          </div>
        </form>

        <div className="feed">
          {posts.map(post => (
            <PostCard key={post.id} post={post} currentUserId={currentUserId} onDelete={handleDelete} />
          ))}
          {posts.length === 0 && <p className="empty">まだ投稿がありません</p>}
        </div>
      </main>
    </div>
  )
}
