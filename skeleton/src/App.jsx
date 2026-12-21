import TopHeader from './components/TopHeader'
import ChatFeed from './components/ChatFeed'
import MessageComposer from './components/MessageComposer'
import ProfileSidebar from './components/ProfileSidebar'

export default function App() {
  return (
    <div className="flex h-full min-h-0 flex-col bg-[var(--bg)]" aria-hidden="true">
      <TopHeader />
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <ChatFeed />
          <MessageComposer />
        </div>
        <ProfileSidebar />
      </div>
    </div>
  )
}
