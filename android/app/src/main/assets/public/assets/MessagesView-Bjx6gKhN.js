import { Ct as Plus, K as subscribeTypingStatus, Kt as require_react, L as setTypingStatus, O as deterministicPairId, P as sendChatMessage, St as Search, Tt as MessageCircle, U as subscribeMessages, Wt as ArrowLeft, at as X, ct as Users, f as VerifiedBadge, ft as ThumbsUp, gt as Smile, h as TRANSLATIONS, k as ensureConversation, l as Avatar, lt as User, m as require_jsx_runtime, qt as __toESM, r as formatRelativeTime, ut as UserPlus, xt as Send, zt as Check } from "./index-DN7yHfsI.js";
// src/components/MessagesView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var QUICK_EMOJIS = [
	"😀",
	"😂",
	"❤️",
	"😍",
	"👍",
	"🙏",
	"🎉",
	"🔥"
];
function MessagesView({ currentUser, profiles, friendships, conversations, selectedPeerUid, onSelectPeerUid, language, onOpenProfile, onOpenFriends, onSendFriendRequest, onAcceptFriendRequest }) {
	const t = TRANSLATIONS[language];
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [sendError, setSendError] = (0, import_react.useState)(null);
	const [emojiOpen, setEmojiOpen] = (0, import_react.useState)(false);
	const [peerTyping, setPeerTyping] = (0, import_react.useState)(false);
	const [friendActionBusy, setFriendActionBusy] = (0, import_react.useState)(false);
	const bottomRef = (0, import_react.useRef)(null);
	const inputRef = (0, import_react.useRef)(null);
	const searchInputRef = (0, import_react.useRef)(null);
	const typingTimeoutRef = (0, import_react.useRef)(null);
	const typingExpiryRef = (0, import_react.useRef)(null);
	const isTypingActiveRef = (0, import_react.useRef)(false);
	const lastTypingSentAtRef = (0, import_react.useRef)(0);
	const acceptedFriendIds = (0, import_react.useMemo)(() => {
		const ids = /* @__PURE__ */ new Set();
		for (const f of friendships) if (f.status === "accepted") {
			const other = f.participants.find((id) => id !== currentUser.uid);
			if (other) ids.add(other);
		}
		return ids;
	}, [friendships, currentUser.uid]);
	const otherMembers = (0, import_react.useMemo)(() => profiles.filter((p) => p.uid !== currentUser.uid && acceptedFriendIds.has(p.uid)), [
		profiles,
		currentUser.uid,
		acceptedFriendIds
	]);
	const profileMap = (0, import_react.useMemo)(() => new Map(profiles.map((p) => [p.uid, p])), [profiles]);
	const isSelectedPeerFriend = Boolean(selectedPeerUid && acceptedFriendIds.has(selectedPeerUid));
	const activeConversation = (0, import_react.useMemo)(() => selectedPeerUid && isSelectedPeerFriend ? conversations.find((c) => c.participants.includes(selectedPeerUid)) : void 0, [
		conversations,
		selectedPeerUid,
		isSelectedPeerFriend
	]);
	const activeConvId = selectedPeerUid && isSelectedPeerFriend ? deterministicPairId(currentUser.uid, selectedPeerUid) : null;
	const hasConversation = Boolean(activeConversation);
	(0, import_react.useEffect)(() => {
		setSendError(null);
		if (!activeConvId || !hasConversation || !isSelectedPeerFriend) {
			setMessages([]);
			return;
		}
		const unsub = subscribeMessages(activeConvId, currentUser.uid, setMessages);
		return () => unsub();
	}, [
		activeConvId,
		hasConversation,
		isSelectedPeerFriend,
		currentUser.uid
	]);
	(0, import_react.useEffect)(() => {
		if (typingExpiryRef.current) {
			clearTimeout(typingExpiryRef.current);
			typingExpiryRef.current = null;
		}
		if (!activeConvId || !hasConversation || !selectedPeerUid || !isSelectedPeerFriend) {
			setPeerTyping(false);
			return;
		}
		const unsub = subscribeTypingStatus(activeConvId, selectedPeerUid, (status) => {
			if (typingExpiryRef.current) {
				clearTimeout(typingExpiryRef.current);
				typingExpiryRef.current = null;
			}
			if (!status || !status.isTyping) {
				setPeerTyping(false);
				return;
			}
			const updatedMs = status.updatedAt?.toMillis() ?? Date.now();
			const ageMs = Math.max(0, Date.now() - updatedMs);
			if (ageMs >= 8e3) {
				setPeerTyping(false);
				return;
			}
			setPeerTyping(true);
			typingExpiryRef.current = setTimeout(() => {
				setPeerTyping(false);
			}, 8e3 - ageMs);
		});
		return () => {
			unsub();
			if (typingExpiryRef.current) {
				clearTimeout(typingExpiryRef.current);
				typingExpiryRef.current = null;
			}
			setPeerTyping(false);
		};
	}, [
		activeConvId,
		hasConversation,
		selectedPeerUid
	]);
	(0, import_react.useEffect)(() => {
		const peerForCleanup = selectedPeerUid;
		return () => {
			if (typingTimeoutRef.current) {
				clearTimeout(typingTimeoutRef.current);
				typingTimeoutRef.current = null;
			}
			if (isTypingActiveRef.current && peerForCleanup) {
				isTypingActiveRef.current = false;
				lastTypingSentAtRef.current = 0;
				setTypingStatus(currentUser.uid, peerForCleanup, false).catch(() => {});
			}
		};
	}, [currentUser.uid, selectedPeerUid]);
	(0, import_react.useEffect)(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [
		messages.length,
		selectedPeerUid,
		peerTyping
	]);
	(0, import_react.useEffect)(() => {
		if (selectedPeerUid) setTimeout(() => inputRef.current?.focus(), 60);
	}, [selectedPeerUid]);
	const openSearchBar = () => {
		setSearchOpen(true);
		setTimeout(() => searchInputRef.current?.focus(), 50);
	};
	const handleDraftChange = (nextValue) => {
		setDraft(nextValue);
		if (!selectedPeerUid) return;
		if (typingTimeoutRef.current) {
			clearTimeout(typingTimeoutRef.current);
			typingTimeoutRef.current = null;
		}
		if (nextValue.trim().length > 0) {
			const now = Date.now();
			if (!isTypingActiveRef.current || now - lastTypingSentAtRef.current > 3e3) {
				isTypingActiveRef.current = true;
				lastTypingSentAtRef.current = now;
				setTypingStatus(currentUser.uid, selectedPeerUid, true).catch(() => {});
			}
			const targetPeer = selectedPeerUid;
			typingTimeoutRef.current = setTimeout(() => {
				if (isTypingActiveRef.current) {
					isTypingActiveRef.current = false;
					lastTypingSentAtRef.current = 0;
					setTypingStatus(currentUser.uid, targetPeer, false).catch(() => {});
				}
			}, 2500);
		} else if (isTypingActiveRef.current) {
			isTypingActiveRef.current = false;
			lastTypingSentAtRef.current = 0;
			setTypingStatus(currentUser.uid, selectedPeerUid, false).catch(() => {});
		}
	};
	const sendText = async (rawText) => {
		if (!selectedPeerUid || !isSelectedPeerFriend || !rawText.trim() || sending) return;
		if (typingTimeoutRef.current) {
			clearTimeout(typingTimeoutRef.current);
			typingTimeoutRef.current = null;
		}
		isTypingActiveRef.current = false;
		lastTypingSentAtRef.current = 0;
		setSending(true);
		setSendError(null);
		try {
			const convId = await ensureConversation(currentUser.uid, selectedPeerUid);
			const participants = [currentUser.uid, selectedPeerUid].sort();
			await sendChatMessage(convId, participants, currentUser.uid, rawText);
			if (rawText === draft) setDraft("");
			setEmojiOpen(false);
		} catch (err) {
			const msg = err instanceof Error ? err.message : "";
			setSendError(msg && !msg.startsWith("{") ? msg : t.sendFailedErr);
		} finally {
			setSending(false);
		}
	};
	const handleSend = async (e) => {
		e.preventDefault();
		await sendText(draft);
	};
	const selectedPeer = selectedPeerUid ? profileMap.get(selectedPeerUid) : void 0;
	const typingLabel = selectedPeer?.gender === "female" ? t.typingStatusFemale : t.typingStatus;
	const convByPeer = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const c of conversations) {
			const peer = c.participants.find((id) => id !== currentUser.uid);
			if (peer) map.set(peer, c);
		}
		return map;
	}, [conversations, currentUser.uid]);
	const orderedPeers = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		return [...otherMembers.filter((m) => {
			if (!q) return true;
			return m.displayName.toLowerCase().includes(q) || m.handle.toLowerCase().includes(q) || m.location.toLowerCase().includes(q);
		})].sort((a, b) => {
			const ca = convByPeer.get(a.uid)?.updatedAt?.toMillis() ?? 0;
			const cb = convByPeer.get(b.uid)?.updatedAt?.toMillis() ?? 0;
			if (cb !== ca) return cb - ca;
			return a.displayName.localeCompare(b.displayName);
		});
	}, [
		otherMembers,
		convByPeer,
		searchQuery
	]);
	const lastMyMessageId = (0, import_react.useMemo)(() => {
		for (let i = messages.length - 1; i >= 0; i--) if (messages[i].senderId === currentUser.uid) return messages[i].id;
		return null;
	}, [messages, currentUser.uid]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[1120px] mx-auto bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100dvh-164px)] lg:h-[calc(100vh-132px)] min-h-[480px]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: `relative ${selectedPeer ? "hidden md:flex" : "flex"} md:col-span-4 border-r border-slate-200 dark:border-slate-800 flex-col overflow-hidden`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 pt-3.5 pb-2 space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white",
							children: t.messagesTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								if (searchOpen && !searchQuery) setSearchOpen(false);
								else openSearchBar();
							},
							"aria-label": t.searchMessenger,
							className: "w-10 h-10 rounded-full bg-[#F0F2F5] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 flex items-center justify-center cursor-pointer transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-5 h-5" })
						})]
					}), (searchOpen || searchQuery.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex items-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: searchInputRef,
								type: "search",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: t.searchMessenger,
								className: "w-full rounded-full border border-slate-200 dark:border-slate-700 bg-[#F0F2F5] dark:bg-slate-900 pl-9 pr-9 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#0084FF]"
							}),
							searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSearchQuery(""),
								"aria-label": t.close,
								className: "absolute right-2.5 w-6 h-6 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
							})
						]
					})]
				}),
				otherMembers.length > 0 && !searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-3.5 py-2.5 flex items-start gap-3.5 overflow-x-auto border-b border-slate-100 dark:border-slate-800/80 shrink-0",
					children: otherMembers.slice(0, 14).map((member) => {
						const firstName = member.displayName.split(" ")[0] || member.displayName;
						const isSelected = selectedPeerUid === member.uid;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSelectPeerUid(member.uid),
							className: "flex flex-col items-center gap-1.5 w-14 shrink-0 cursor-pointer group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `relative rounded-full p-0.5 ${isSelected ? "ring-2 ring-[#0084FF]" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
									src: member.avatarUrl,
									name: member.displayName,
									size: "lg",
									className: "w-13 h-13 group-hover:scale-105 transition-transform"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#31A24C] ring-2 ring-white dark:ring-[#181F29]" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-medium text-slate-700 dark:text-slate-300 truncate max-w-full",
								children: firstName
							})]
						}, `strip-${member.uid}`);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto px-2 py-1.5 pb-20 space-y-0.5",
					children: orderedPeers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-6 text-center space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-6 h-6" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500 dark:text-slate-400 leading-relaxed",
								children: searchQuery ? t.noMembersFound : t.messengerFriendsOnlyHint
							}),
							!searchQuery && onOpenFriends && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onOpenFriends,
								className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0084FF] hover:bg-[#0073E6] text-white text-xs font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.findFriendsBtn })]
							})
						]
					}) : orderedPeers.map((member) => {
						const conv = convByPeer.get(member.uid);
						const isSelected = selectedPeerUid === member.uid;
						const isIncomingLatest = Boolean(conv && conv.lastSenderId !== currentUser.uid);
						const isMyLatest = Boolean(conv && conv.lastSenderId === currentUser.uid);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSelectPeerUid(member.uid),
							className: `w-full px-2.5 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors cursor-pointer ${isSelected ? "bg-[#0084FF]/10 dark:bg-[#0084FF]/20" : "hover:bg-slate-100/80 dark:hover:bg-slate-800/60"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
										src: member.avatarUrl,
										name: member.displayName,
										size: "lg"
									}), conv?.updatedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute -bottom-0.5 -right-0.5 px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-white dark:border-[#181F29] text-[10px] font-bold leading-none tabular-nums",
										children: formatRelativeTime(conv.updatedAt, language)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: `text-[16px] flex items-center gap-1 truncate ${isIncomingLatest ? "font-bold text-slate-900 dark:text-white" : "font-semibold text-slate-900 dark:text-white"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: member.displayName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
											verified: member.isVerified,
											label: t.verifiedAccount
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: `text-[14px] truncate mt-0.5 ${isIncomingLatest ? "font-semibold text-slate-800 dark:text-slate-200" : "text-slate-500 dark:text-slate-400"}`,
										children: conv?.lastMessage ? `${conv.lastSenderId === currentUser.uid ? `${t.youPrefix} ` : ""}${conv.lastMessage}` : `@${member.handle}`
									})]
								}),
								isMyLatest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-4.5 h-4.5 rounded-full bg-[#0084FF] text-white flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 stroke-[3]" })
								}),
								isIncomingLatest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-[#0084FF] shrink-0" })
							]
						}, member.uid);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: openSearchBar,
					"aria-label": t.searchMessenger,
					className: "absolute bottom-4 right-4 w-12 h-12 rounded-full bg-[#0084FF] hover:bg-[#0073E6] text-white shadow-lg flex items-center justify-center cursor-pointer transition-transform active:scale-95",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-6 h-6" })
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: `${selectedPeer ? "flex" : "hidden md:flex"} md:col-span-8 flex-col overflow-hidden bg-white dark:bg-[#181F29]`,
			children: !selectedPeer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 flex flex-col items-center justify-center p-8 text-center gap-3 text-slate-500 dark:text-slate-400",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-16 h-16 rounded-full bg-[#0084FF]/10 text-[#0084FF] flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-8 h-8" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display font-bold text-lg text-slate-900 dark:text-white",
						children: t.messagesTitle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm max-w-xs",
						children: otherMembers.length === 0 ? t.messengerFriendsOnlyHint : t.selectConversation
					}),
					otherMembers.length === 0 && onOpenFriends && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onOpenFriends,
						className: "mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0084FF] hover:bg-[#0073E6] text-white text-sm font-semibold cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.findFriendsBtn })]
					})
				]
			}) : !isSelectedPeerFriend ? (() => {
				const pendingRel = friendships.find((f) => f.status === "pending" && f.participants.includes(selectedPeer.uid));
				const isIncomingReq = Boolean(pendingRel && pendingRel.recipientId === currentUser.uid);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onSelectPeerUid(null),
							"aria-label": t.backToList,
							className: "md:hidden w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-5 h-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display font-bold text-base text-slate-900 dark:text-white truncate",
							children: selectedPeer.displayName
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 flex flex-col items-center justify-center p-8 text-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
								src: selectedPeer.avatarUrl,
								name: selectedPeer.displayName,
								size: "lg"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1 max-w-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-display font-bold text-lg text-slate-900 dark:text-white flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedPeer.displayName }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
											verified: selectedPeer.isVerified,
											label: t.verifiedAccount
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-[#0084FF]",
										children: t.messageRequiresFriendTitle
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500 dark:text-slate-400",
										children: pendingRel && !isIncomingReq ? t.friendRequestPendingHint : t.messageRequiresFriendDesc
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-center gap-2.5 pt-2",
								children: [isIncomingReq && pendingRel && onAcceptFriendRequest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: friendActionBusy,
									onClick: async () => {
										setFriendActionBusy(true);
										try {
											await onAcceptFriendRequest(pendingRel);
										} finally {
											setFriendActionBusy(false);
										}
									},
									className: "px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer disabled:opacity-50",
									children: t.acceptFriendToChat
								}) : !pendingRel && onSendFriendRequest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: friendActionBusy,
									onClick: async () => {
										setFriendActionBusy(true);
										try {
											await onSendFriendRequest(selectedPeer.uid);
										} finally {
											setFriendActionBusy(false);
										}
									},
									className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.addFriend })]
								}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onOpenProfile(selectedPeer.uid),
									className: "px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer",
									children: t.viewProfile
								})]
							})
						]
					})]
				});
			})() : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onSelectPeerUid(null),
							"aria-label": t.backToList,
							className: "md:hidden w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-5 h-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onOpenProfile(selectedPeer.uid),
							className: "flex items-center gap-3 text-left min-w-0 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
								src: selectedPeer.avatarUrl,
								name: selectedPeer.displayName,
								size: "md"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-1.5 truncate",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: selectedPeer.displayName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
										verified: selectedPeer.isVerified,
										label: t.verifiedAccount
									})]
								}), peerTyping ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[#0084FF] animate-pulse truncate",
									children: typingLabel
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 truncate",
									children: selectedPeer.location || `@${selectedPeer.handle}`
								})]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onOpenProfile(selectedPeer.uid),
						className: "px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden sm:inline",
							children: t.viewProfile
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto px-4 py-5 space-y-1 bg-white dark:bg-[#141922]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-center text-center py-4 pb-6 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
								src: selectedPeer.avatarUrl,
								name: selectedPeer.displayName,
								size: "lg"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-display font-bold text-base text-slate-900 dark:text-white flex items-center justify-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedPeer.displayName }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
									verified: selectedPeer.isVerified,
									label: t.verifiedAccount
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: [
									t.messengerSubtitle,
									" · @",
									selectedPeer.handle
								]
							})] })]
						}),
						messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "py-6 text-center text-sm text-slate-500 dark:text-slate-400",
							children: t.noMessagesYet
						}) : messages.map((msg, idx) => {
							const isMine = msg.senderId === currentUser.uid;
							const prev = messages[idx - 1];
							const next = messages[idx + 1];
							const prevTime = prev?.createdAt?.toMillis() ?? 0;
							const currTime = msg.createdAt?.toMillis() ?? 0;
							const showTimeDivider = idx === 0 || prevTime > 0 && currTime > 0 && currTime - prevTime > 9e5;
							const isSameAsPrev = Boolean(prev && prev.senderId === msg.senderId && !showTimeDivider);
							const isSameAsNext = Boolean(next && next.senderId === msg.senderId);
							const showPeerAvatar = !isMine && !isSameAsNext;
							let bubbleRadius = "rounded-2xl";
							if (isMine) {
								if (isSameAsPrev && isSameAsNext) bubbleRadius = "rounded-2xl rounded-r-md";
								else if (isSameAsPrev) bubbleRadius = "rounded-2xl rounded-tr-md";
								else if (isSameAsNext) bubbleRadius = "rounded-2xl rounded-br-md";
							} else if (isSameAsPrev && isSameAsNext) bubbleRadius = "rounded-2xl rounded-l-md";
							else if (isSameAsPrev) bubbleRadius = "rounded-2xl rounded-tl-md";
							else if (isSameAsNext) bubbleRadius = "rounded-2xl rounded-bl-md";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								showTimeDivider && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "py-3 text-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-medium text-slate-400 tabular-nums",
										children: formatRelativeTime(msg.createdAt, language)
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `flex items-end gap-2 ${isMine ? "justify-end" : "justify-start"} ${isSameAsPrev ? "mt-0.5" : "mt-3"}`,
									children: [!isMine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-7 shrink-0",
										children: showPeerAvatar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
											src: selectedPeer.avatarUrl,
											name: selectedPeer.displayName,
											size: "xs"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										title: formatRelativeTime(msg.createdAt, language),
										className: `max-w-[78%] px-4 py-2.5 text-base leading-snug break-words whitespace-pre-wrap ${bubbleRadius} ${isMine ? "bg-[#0084FF] text-white" : "bg-[#E4E6EB] dark:bg-slate-800 text-slate-900 dark:text-slate-100"}`,
										children: msg.text
									})]
								}),
								isMine && msg.id === lastMyMessageId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-400 text-right mt-1 px-1",
									children: [
										t.messageSentStatus,
										" · ",
										formatRelativeTime(msg.createdAt, language)
									]
								})
							] }, msg.id);
						}),
						peerTyping && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-end gap-2 justify-start mt-3",
							"aria-live": "polite",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-7 shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
									src: selectedPeer.avatarUrl,
									name: selectedPeer.displayName,
									size: "xs"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-4 py-3 rounded-2xl rounded-bl-md bg-[#E4E6EB] dark:bg-slate-800 inline-flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-slate-500 dark:bg-slate-400 animate-bounce [animation-delay:-0.3s]" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-slate-500 dark:bg-slate-400 animate-bounce [animation-delay:-0.15s]" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-slate-500 dark:bg-slate-400 animate-bounce" })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: bottomRef })
					]
				}),
				sendError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 py-2 bg-red-50 dark:bg-red-950/40 border-t border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300",
					children: sendError
				}),
				emojiOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center gap-2 overflow-x-auto",
					children: QUICK_EMOJIS.map((emoji) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setDraft((prev) => `${prev}${emoji}`);
							inputRef.current?.focus();
						},
						className: "w-9 h-9 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-xl flex items-center justify-center cursor-pointer shrink-0",
						children: emoji
					}, emoji))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSend,
					className: "p-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-[#181F29]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setEmojiOpen((v) => !v),
							"aria-label": "Emoji",
							className: `w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${emojiOpen ? "bg-[#0084FF]/15 text-[#0084FF]" : "text-[#0084FF] hover:bg-slate-100 dark:hover:bg-slate-800"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smile, { className: "w-5 h-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: inputRef,
							type: "text",
							value: draft,
							onChange: (e) => handleDraftChange(e.target.value),
							onBlur: () => {
								if (isTypingActiveRef.current && selectedPeerUid) {
									if (typingTimeoutRef.current) {
										clearTimeout(typingTimeoutRef.current);
										typingTimeoutRef.current = null;
									}
									isTypingActiveRef.current = false;
									lastTypingSentAtRef.current = 0;
									setTypingStatus(currentUser.uid, selectedPeerUid, false).catch(() => {});
								}
							},
							maxLength: 1e3,
							placeholder: t.typeMessage,
							className: "flex-1 rounded-full border border-transparent focus:border-[#0084FF] bg-[#F0F2F5] dark:bg-slate-900 px-4 py-2.5 text-base text-slate-900 dark:text-white focus:outline-none"
						}),
						draft.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: sending,
							"aria-label": t.send,
							className: "w-10 h-10 rounded-full bg-[#0084FF] hover:bg-[#0073E6] disabled:opacity-50 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" })
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: sending,
							onClick: () => sendText("👍"),
							"aria-label": "Send thumbs up",
							className: "w-10 h-10 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-[#0084FF] flex items-center justify-center cursor-pointer shrink-0 transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: "w-5 h-5 fill-[#0084FF]" })
						})
					]
				})
			] })
		})]
	});
}
export { MessagesView };
