import { Gt as createLucideIcon, Tt as MessageCircle, at as X, f as VerifiedBadge, h as TRANSLATIONS, l as Avatar, m as require_jsx_runtime, ut as UserPlus } from "./index-DbMbTO_U.js";
import { t as UserCheck } from "./user-check-B3iW_DJy.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var UserMinus = createLucideIcon("user-minus", [
	["path", {
		d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
		key: "1yyitq"
	}],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4",
		key: "nufk8"
	}],
	["line", {
		x1: "22",
		x2: "16",
		y1: "11",
		y2: "11",
		key: "1shjgl"
	}]
]);
// src/components/FriendsView.tsx
var import_jsx_runtime = require_jsx_runtime();
function FriendsView({ currentUser, profiles, friendships, language, onSendRequest, onAcceptRequest, onRemoveFriendship, onStartMessage, onOpenProfile }) {
	const t = TRANSLATIONS[language];
	const profileMap = new Map(profiles.map((p) => [p.uid, p]));
	const relationByOtherUid = /* @__PURE__ */ new Map();
	for (const f of friendships) {
		const otherUid = f.participants.find((id) => id !== currentUser.uid);
		if (otherUid) relationByOtherUid.set(otherUid, f);
	}
	const incomingRequests = friendships.filter((f) => f.status === "pending" && f.recipientId === currentUser.uid);
	const acceptedFriendships = friendships.filter((f) => f.status === "accepted");
	const discoverableProfiles = profiles.filter((p) => p.uid !== currentUser.uid && !relationByOtherUid.has(p.uid));
	const outgoingRequests = friendships.filter((f) => f.status === "pending" && f.requesterId === currentUser.uid);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[1080px] mx-auto space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center justify-between",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
					children: t.friendsTitle
				})
			}),
			incomingRequests.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-base font-bold text-slate-900 dark:text-white",
					children: [
						t.friendRequests,
						" (",
						incomingRequests.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
					children: incomingRequests.map((req) => {
						const sender = profileMap.get(req.requesterId);
						if (!sender) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onOpenProfile(sender.uid),
								className: "flex items-center gap-3 text-left cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
									src: sender.avatarUrl,
									name: sender.displayName,
									size: "lg"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: sender.displayName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
											verified: sender.isVerified,
											label: t.verifiedAccount
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500 dark:text-slate-400 truncate",
										children: sender.location || `@${sender.handle}`
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onAcceptRequest(req),
									className: "px-3 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer whitespace-nowrap",
									children: t.accept
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onRemoveFriendship(req.id),
									className: "px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold cursor-pointer whitespace-nowrap",
									children: t.decline
								})]
							})]
						}, req.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-base font-bold text-slate-900 dark:text-white",
					children: [
						t.yourFriends,
						" (",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: acceptedFriendships.length
						}),
						")"
					]
				}), acceptedFriendships.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400",
					children: t.friendsEmptyHint
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
					children: acceptedFriendships.map((f) => {
						const otherUid = f.participants.find((id) => id !== currentUser.uid) || "";
						const friend = profileMap.get(otherUid);
						if (!friend) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onOpenProfile(friend.uid),
								className: "flex items-center gap-3 text-left cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
									src: friend.avatarUrl,
									name: friend.displayName,
									size: "lg"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: friend.displayName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
											verified: friend.isVerified,
											label: t.verifiedAccount
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500 dark:text-slate-400 truncate",
										children: friend.workplace || friend.location || `@${friend.handle}`
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => onStartMessage(friend.uid),
									className: "flex-1 px-3 py-2 rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.message })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onRemoveFriendship(f.id),
									"aria-label": t.unfriend,
									title: t.unfriend,
									className: "px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-600 dark:text-slate-300 hover:text-red-600 text-xs font-semibold cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserMinus, { className: "w-4 h-4" })
								})]
							})]
						}, f.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-base font-bold text-slate-900 dark:text-white",
					children: t.discoverPeople
				}), discoverableProfiles.length === 0 && outgoingRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400",
					children: t.discoverEmptyHint
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
					children: [outgoingRequests.map((req) => {
						const target = profileMap.get(req.recipientId);
						if (!target) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onOpenProfile(target.uid),
								className: "flex items-center gap-3 text-left cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
									src: target.avatarUrl,
									name: target.displayName,
									size: "lg"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: target.displayName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
											verified: target.isVerified,
											label: t.verifiedAccount
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-slate-500 dark:text-slate-400 truncate",
										children: target.location || t.mutualCommunity
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex-1 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-semibold flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.requestSent })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onRemoveFriendship(req.id),
									className: "px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 text-sm font-semibold cursor-pointer",
									"aria-label": t.cancel,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})]
							})]
						}, req.id);
					}), discoverableProfiles.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onOpenProfile(person.uid),
							className: "flex items-center gap-3 text-left cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
								src: person.avatarUrl,
								name: person.displayName,
								size: "lg"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-display font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: person.displayName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
										verified: person.isVerified,
										label: t.verifiedAccount
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-500 dark:text-slate-400 truncate",
									children: person.location || `@${person.handle}`
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onSendRequest(person.uid),
								className: "flex-1 px-3 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.addFriend })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onStartMessage(person.uid),
								className: "px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer",
								"aria-label": t.message,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4" })
							})]
						})]
					}, person.uid))]
				})]
			})
		]
	});
}
export { FriendsView };
