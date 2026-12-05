import { MessageCircle, UserCheck, UserMinus, UserPlus, X } from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import type { Friendship, LanguageCode, PublicProfile } from '../types';
import { Avatar, VerifiedBadge } from './MediaPrimitives';

interface FriendsViewProps {
  currentUser: PublicProfile;
  profiles: PublicProfile[];
  friendships: Friendship[];
  language: LanguageCode;
  onSendRequest: (targetUid: string) => Promise<void>;
  onAcceptRequest: (friendship: Friendship) => Promise<void>;
  onRemoveFriendship: (friendshipId: string) => Promise<void>;
  onStartMessage: (targetUid: string) => Promise<void>;
  onOpenProfile: (uid: string) => void;
}

export function FriendsView({
  currentUser,
  profiles,
  friendships,
  language,
  onSendRequest,
  onAcceptRequest,
  onRemoveFriendship,
  onStartMessage,
  onOpenProfile,
}: FriendsViewProps) {
  const t = TRANSLATIONS[language];

  const profileMap = new Map(profiles.map((p) => [p.uid, p]));
  const relationByOtherUid = new Map<string, Friendship>();
  for (const f of friendships) {
    const otherUid = f.participants.find((id) => id !== currentUser.uid);
    if (otherUid) relationByOtherUid.set(otherUid, f);
  }

  const incomingRequests = friendships.filter(
    (f) => f.status === 'pending' && f.recipientId === currentUser.uid
  );
  const acceptedFriendships = friendships.filter((f) => f.status === 'accepted');
  const discoverableProfiles = profiles.filter(
    (p) => p.uid !== currentUser.uid && !relationByOtherUid.has(p.uid)
  );
  const outgoingRequests = friendships.filter(
    (f) => f.status === 'pending' && f.requesterId === currentUser.uid
  );

  return (
    <div className="max-w-[1080px] mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t.friendsTitle}
        </h1>
      </div>

      {/* Incoming Friend Requests */}
      {incomingRequests.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {t.friendRequests} ({incomingRequests.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {incomingRequests.map((req) => {
              const sender = profileMap.get(req.requesterId);
              if (!sender) return null;
              return (
                <div
                  key={req.id}
                  className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProfile(sender.uid)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    <Avatar src={sender.avatarUrl} name={sender.displayName} size="lg" />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate">
                        <span className="truncate">{sender.displayName}</span>
                        <VerifiedBadge verified={sender.isVerified} label={t.verifiedAccount} />
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                        {sender.location || `@${sender.handle}`}
                      </p>
                    </div>
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onAcceptRequest(req)}
                      className="px-3 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      {t.accept}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFriendship(req.id)}
                      className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      {t.decline}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Your Friends */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          {t.yourFriends} (<span className="tabular-nums">{acceptedFriendships.length}</span>)
        </h2>

        {acceptedFriendships.length === 0 ? (
          <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400">
            {language === 'ha'
              ? 'Babu abokai da aka haɗa tukuna. Aika buƙatar abota a ƙasa.'
              : 'No connected friends yet. Send a friend request below to connect.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {acceptedFriendships.map((f) => {
              const otherUid = f.participants.find((id) => id !== currentUser.uid) || '';
              const friend = profileMap.get(otherUid);
              if (!friend) return null;
              return (
                <div
                  key={f.id}
                  className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProfile(friend.uid)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    <Avatar src={friend.avatarUrl} name={friend.displayName} size="lg" />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate">
                        <span className="truncate">{friend.displayName}</span>
                        <VerifiedBadge verified={friend.isVerified} label={t.verifiedAccount} />
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                        {friend.workplace || friend.location || `@${friend.handle}`}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onStartMessage(friend.uid)}
                      className="flex-1 px-3 py-2 rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{t.message}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFriendship(f.id)}
                      aria-label={t.unfriend}
                      title={t.unfriend}
                      className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-600 dark:text-slate-300 hover:text-red-600 text-xs font-semibold cursor-pointer"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Discover People & Outgoing Pending */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          {t.discoverPeople}
        </h2>

        {discoverableProfiles.length === 0 && outgoingRequests.length === 0 ? (
          <div className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400">
            {language === 'ha'
              ? 'Za a nuna sabbin mambobin All In One anan da zarar sun shiga.'
              : 'New All In One members will appear here as they join the community.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {outgoingRequests.map((req) => {
              const target = profileMap.get(req.recipientId);
              if (!target) return null;
              return (
                <div
                  key={req.id}
                  className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProfile(target.uid)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    <Avatar src={target.avatarUrl} name={target.displayName} size="lg" />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate">
                        <span className="truncate">{target.displayName}</span>
                        <VerifiedBadge verified={target.isVerified} label={t.verifiedAccount} />
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                        {target.location || t.mutualCommunity}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="flex-1 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-semibold flex items-center justify-center gap-1.5">
                      <UserCheck className="w-4 h-4" />
                      <span>{t.requestSent}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveFriendship(req.id)}
                      className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 text-sm font-semibold cursor-pointer"
                      aria-label={t.cancel}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {discoverableProfiles.map((person) => (
              <div
                key={person.uid}
                className="bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => onOpenProfile(person.uid)}
                  className="flex items-center gap-3 text-left cursor-pointer"
                >
                  <Avatar src={person.avatarUrl} name={person.displayName} size="lg" />
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate">
                      <span className="truncate">{person.displayName}</span>
                      <VerifiedBadge verified={person.isVerified} label={t.verifiedAccount} />
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                      {person.location || `@${person.handle}`}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSendRequest(person.uid)}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{t.addFriend}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartMessage(person.uid)}
                    className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                    aria-label={t.message}
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
