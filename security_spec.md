# All In One Security Specification

## 1. Data Invariants
1. **PII Isolation**: Private user data (`email`, `language`) lives exclusively in `/userPrivate/{userId}` and is readable/writable only by `request.auth.uid == userId`. `/profiles/{userId}` contains zero PII.
2. **Identity Integrity**: Every user-authored document (`posts`, `comments`, `stories`, `likes`, `friendships`, `messages`, `notifications`) enforces that the author/actor/requester UID matches `request.auth.uid` on creation and remains immutable thereafter.
3. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must equal `request.time` on creation/update, and `createdAt` is strictly immutable.
4. **Atomicity & Relationship Integrity**:
   - Liking or unliking a post requires an atomic batch updating `posts/{postId}.likesCount` and creating/deleting `posts/{postId}/likes/{userId}` simultaneously (`existsAfter`).
   - Adding a comment requires the parent post to exist (`exists(...)`) and atomically increments `commentsCount`.
   - Friendship transitions are strictly one-way (`pending` -> `accepted` by `recipientId` only); once `accepted`, status is locked.
5. **Master Gate & Query Enforcement**: Conversation messages require membership in the parent `/conversations/{conversationId}` (`get()` on get/create) and explicit `request.auth.uid in resource.data.participantIds` on `list` queries without `get()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **PII Snooping**: Authenticated User B attempts `get` on `/userPrivate/userA` -> `PERMISSION_DENIED`.
2. **Profile Shadow Field**: User A attempts `create` on `/profiles/userA` with an extra `"isVerified": true` ghost field -> `PERMISSION_DENIED`.
3. **Author Spoofing**: User B creates a post in `/posts/p1` with `"authorId": "userA"` -> `PERMISSION_DENIED`.
4. **Timestamp Forgery**: User A creates a post with a backdated client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
5. **Unbounded Content Poisoning**: User A submits a post with `content.size() > 2000` or invalid `postId` length > 128 -> `PERMISSION_DENIED`.
6. **Non-Atomic Like Inflation**: User B increments `posts/p1.likesCount` by +50 or without creating `/posts/p1/likes/userB` in the same batch -> `PERMISSION_DENIED`.
7. **Unauthorized Post Edit**: User B attempts to update `posts/p1.content` owned by User A -> `PERMISSION_DENIED`.
8. **Orphaned Comment**: User A creates a comment under `/posts/nonExistent/comments/c1` -> `PERMISSION_DENIED`.
9. **Self-Accepting Friend Request**: User A (the requester) attempts to update `friendships/A_B.status` from `pending` to `accepted` -> `PERMISSION_DENIED`.
10. **Terminal Friendship Revert**: User B attempts to update `friendships/A_B.status` from `accepted` back to `pending` -> `PERMISSION_DENIED`.
11. **Conversation Eavesdropping**: User C (not in `participants`) attempts `get` or `list` on `/conversations/A_B/messages` -> `PERMISSION_DENIED`.
12. **Blanket List Scraping**: User C attempts an unfiltered `list` on `/notifications` without matching `recipientId == request.auth.uid` -> `PERMISSION_DENIED`.
