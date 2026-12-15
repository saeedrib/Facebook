import { $ as SCHEMA_LIMITS, A as publishStarterCommunityPosts, B as subscribeAllProfilesForAdmin, D as deletePost, F as setProfileVerified, Gt as createLucideIcon, I as setProfileVisibility, Kt as require_react, M as reviewPayoutRequest, Q as updatePost, R as subscribeAllMonetizationProfilesForAdmin, Rt as CircleCheck, St as Search, Ut as BadgeDollarSign, V as subscribeAllUserPrivatesForAdmin, dt as Trash2, et as COMMUNITY_SEED_ENTRIES, f as VerifiedBadge, g as adminSetMonetizationApproval, h as TRANSLATIONS, ht as Sparkles, l as Avatar, lt as User, m as require_jsx_runtime, mt as Star, qt as __toESM, r as formatRelativeTime, v as clearStarterCommunityPosts, wt as PenLine, yt as ShieldCheck, z as subscribeAllPayoutRequestsForAdmin, zt as Check } from "./index-DN7yHfsI.js";
import { n as Clock, r as CircleX, t as Wallet } from "./wallet-D0BuDlB7.js";
import { t as Eye } from "./eye-DkjMKZid.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var EyeOff = createLucideIcon("eye-off", [
	["path", {
		d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
		key: "ct8e1f"
	}],
	["path", {
		d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
		key: "151rxh"
	}],
	["path", {
		d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
		key: "13bj9a"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}]
]);
// src/components/AdminDashboard.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AdminDashboard({ currentUser, posts, stories, pagesCount, groupsCount, language, onOpenProfile }) {
	const t = TRANSLATIONS[language];
	const [allProfiles, setAllProfiles] = (0, import_react.useState)([]);
	const [allPrivates, setAllPrivates] = (0, import_react.useState)([]);
	const [allMonetizations, setAllMonetizations] = (0, import_react.useState)([]);
	const [allPayoutRequests, setAllPayoutRequests] = (0, import_react.useState)([]);
	const [loaded, setLoaded] = (0, import_react.useState)(false);
	const [memberSearch, setMemberSearch] = (0, import_react.useState)("");
	const [memberFilter, setMemberFilter] = (0, import_react.useState)("real");
	const [payoutFilter, setPayoutFilter] = (0, import_react.useState)("all");
	const [payoutNotes, setPayoutNotes] = (0, import_react.useState)({});
	const [payoutBusyId, setPayoutBusyId] = (0, import_react.useState)(null);
	const [approvalBusyUid, setApprovalBusyUid] = (0, import_react.useState)(null);
	const [confirmDeleteId, setConfirmDeleteId] = (0, import_react.useState)(null);
	const [editingPostId, setEditingPostId] = (0, import_react.useState)(null);
	const [editPostContent, setEditPostContent] = (0, import_react.useState)("");
	const [editPostLikes, setEditPostLikes] = (0, import_react.useState)("0");
	const [editPostVisibility, setEditPostVisibility] = (0, import_react.useState)("public");
	const [savingPostEdit, setSavingPostEdit] = (0, import_react.useState)(false);
	const [verifyBusyUid, setVerifyBusyUid] = (0, import_react.useState)(null);
	const [seedBusy, setSeedBusy] = (0, import_react.useState)(false);
	const [actionNotice, setActionNotice] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let profilesReady = false;
		let privatesReady = false;
		const unsubProfiles = subscribeAllProfilesForAdmin((list) => {
			setAllProfiles(list);
			profilesReady = true;
			if (privatesReady) setLoaded(true);
		});
		const unsubPrivates = subscribeAllUserPrivatesForAdmin((list) => {
			setAllPrivates(list);
			privatesReady = true;
			if (profilesReady) setLoaded(true);
		});
		const unsubMonetize = subscribeAllMonetizationProfilesForAdmin(setAllMonetizations);
		const unsubPayouts = subscribeAllPayoutRequestsForAdmin(setAllPayoutRequests);
		return () => {
			unsubProfiles();
			unsubPrivates();
			unsubMonetize();
			unsubPayouts();
		};
	}, []);
	const privateByUid = (0, import_react.useMemo)(() => {
		return new Map(allPrivates.map((p) => [p.uid, p]));
	}, [allPrivates]);
	const profileMap = (0, import_react.useMemo)(() => {
		return new Map(allProfiles.map((p) => [p.uid, p]));
	}, [allProfiles]);
	const monetizeByUid = (0, import_react.useMemo)(() => {
		return new Map(allMonetizations.map((m) => [m.uid, m]));
	}, [allMonetizations]);
	const postCountByUid = (0, import_react.useMemo)(() => {
		const counts = /* @__PURE__ */ new Map();
		for (const p of posts) counts.set(p.authorId, (counts.get(p.authorId) ?? 0) + 1);
		return counts;
	}, [posts]);
	const starsCountByUid = (0, import_react.useMemo)(() => {
		const counts = /* @__PURE__ */ new Map();
		for (const p of posts) if ((p.starsCount || 0) > 0) counts.set(p.authorId, (counts.get(p.authorId) ?? 0) + (p.starsCount || 0));
		return counts;
	}, [posts]);
	const realProfiles = (0, import_react.useMemo)(() => allProfiles.filter((p) => !p.uid.startsWith("seed_author_")), [allProfiles]);
	const creatorMonetizeQueue = (0, import_react.useMemo)(() => {
		return realProfiles.map((member) => {
			const m = monetizeByUid.get(member.uid);
			const approved = Boolean(m?.adminApproved || member.monetizationApproved);
			return {
				member,
				monetization: m,
				approved,
				requested: Boolean(m?.approvalRequested) && !approved,
				postsTotal: postCountByUid.get(member.uid) ?? 0,
				starsTotal: starsCountByUid.get(member.uid) ?? 0
			};
		}).filter((item) => item.requested || item.approved || item.monetization || item.postsTotal > 0).sort((a, b) => {
			if (a.requested !== b.requested) return a.requested ? -1 : 1;
			if (a.approved !== b.approved) return a.approved ? -1 : 1;
			return b.postsTotal - a.postsTotal;
		});
	}, [
		realProfiles,
		monetizeByUid,
		postCountByUid,
		starsCountByUid
	]);
	const pendingPayoutCount = (0, import_react.useMemo)(() => allPayoutRequests.filter((r) => r.status === "pending").length, [allPayoutRequests]);
	const filteredPayoutRequests = (0, import_react.useMemo)(() => {
		const list = payoutFilter === "all" ? [...allPayoutRequests] : allPayoutRequests.filter((r) => r.status === payoutFilter);
		const rank = {
			pending: 0,
			approved: 1,
			paid: 2,
			rejected: 3
		};
		list.sort((a, b) => {
			if (payoutFilter === "all" && rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
			return (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0);
		});
		return list;
	}, [allPayoutRequests, payoutFilter]);
	const formatMoney = (amount, currency) => {
		try {
			return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
				style: "currency",
				currency,
				maximumFractionDigits: currency === "NGN" ? 0 : 2
			}).format(amount);
		} catch {
			return `${currency === "NGN" ? "₦" : "$"}${amount.toLocaleString()}`;
		}
	};
	const seededPostsCount = (0, import_react.useMemo)(() => posts.filter((p) => p.id.startsWith("seed_post_")).length, [posts]);
	const verifiedCount = (0, import_react.useMemo)(() => allProfiles.filter((p) => Boolean(p.isVerified)).length, [allProfiles]);
	const newTodayCount = (0, import_react.useMemo)(() => {
		const startOfToday = /* @__PURE__ */ new Date();
		startOfToday.setHours(0, 0, 0, 0);
		const cutoff = startOfToday.getTime();
		return realProfiles.filter((p) => (p.createdAt?.toMillis() ?? 0) >= cutoff).length;
	}, [realProfiles]);
	const filteredMembers = (0, import_react.useMemo)(() => {
		const q = memberSearch.trim().toLowerCase();
		const base = memberFilter === "real" ? realProfiles : memberFilter === "verified" ? allProfiles.filter((p) => Boolean(p.isVerified)) : allProfiles;
		if (!q) return base;
		return base.filter((p) => {
			const priv = privateByUid.get(p.uid);
			return p.displayName.toLowerCase().includes(q) || p.handle.toLowerCase().includes(q) || p.location.toLowerCase().includes(q) || (priv?.phoneNumber.toLowerCase().includes(q) ?? false) || (priv?.email.toLowerCase().includes(q) ?? false);
		});
	}, [
		allProfiles,
		realProfiles,
		memberFilter,
		privateByUid,
		memberSearch
	]);
	const formatGenderLabel = (gender) => {
		if (gender === "male") return t.genderMale;
		if (gender === "female") return t.genderFemale;
		if (gender === "other") return t.genderOther;
		return "—";
	};
	const formatJoinedDate = (p) => {
		if (!p.createdAt) return t.justNow;
		return p.createdAt.toDate().toLocaleString({
			en: "en-US",
			ha: "en-NG",
			yo: "en-NG",
			ig: "en-NG",
			hi: "hi-IN",
			fr: "fr-FR",
			es: "es-ES",
			pt: "pt-PT"
		}[language] || "en-US", {
			month: "short",
			day: "numeric",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[1280px] mx-auto space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
						children: t.adminTitle
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-600 dark:text-slate-400",
						children: t.adminSubtitle
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-slate-500 dark:text-slate-400",
							children: t.totalMembers
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums",
							children: realProfiles.length
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-slate-500 dark:text-slate-400",
							children: t.newToday
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-2xl font-bold text-[#1877F2] tabular-nums",
							children: newTodayCount
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-slate-500 dark:text-slate-400",
							children: t.totalPosts
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums",
							children: posts.length
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-medium text-slate-500 dark:text-slate-400",
							children: [
								t.navPages,
								" · ",
								t.navGroups,
								" · ",
								t.totalStories
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums",
							children: [
								pagesCount,
								" · ",
								groupsCount,
								" · ",
								stories.length
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-[#0866FF]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Community Starter Posts (",
								COMMUNITY_SEED_ENTRIES.length,
								" Diverse Authors)"
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-600 dark:text-slate-400",
							children: seededPostsCount >= COMMUNITY_SEED_ENTRIES.length ? `${seededPostsCount} starter community posts (including NELFUND Hausa & Politics updates) are live on the Home feed.` : `Publish ${COMMUNITY_SEED_ENTRIES.length} varied posts (including NELFUND Hausa & Nigerian Politics with photos, 1K–2K likes & comments).`
						}),
						actionNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-[#0866FF]",
							children: actionNotice
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [seededPostsCount < COMMUNITY_SEED_ENTRIES.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: seedBusy,
						onClick: async () => {
							setSeedBusy(true);
							setActionNotice(null);
							try {
								const created = await publishStarterCommunityPosts(currentUser.uid);
								setActionNotice(created > 0 ? `Published ${created} community posts successfully.` : `All ${COMMUNITY_SEED_ENTRIES.length} starter posts are already live.`);
							} catch (err) {
								setActionNotice(err instanceof Error ? err.message : "Unable to publish starter posts.");
							} finally {
								setSeedBusy(false);
							}
						},
						className: "px-4 py-2 rounded-lg bg-[#0866FF] hover:bg-[#166FE5] text-white text-xs font-semibold cursor-pointer disabled:opacity-60",
						children: seedBusy ? "Publishing..." : `Publish Missing Posts (${COMMUNITY_SEED_ENTRIES.length - seededPostsCount})`
					}), seededPostsCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: seedBusy,
						onClick: async () => {
							setSeedBusy(true);
							setActionNotice(null);
							try {
								const removed = await clearStarterCommunityPosts();
								setActionNotice(`Removed ${removed} starter posts.`);
							} catch (err) {
								setActionNotice(err instanceof Error ? err.message : "Unable to clear starter posts.");
							} finally {
								setSeedBusy(false);
							}
						},
						className: "px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-600 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-60",
						children: [
							"Clear Starter Posts (",
							seededPostsCount,
							")"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 xl:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeDollarSign, { className: "w-4 h-4 text-emerald-600 dark:text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								t.adminMonetizeQueueTitle,
								" (",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular-nums",
									children: creatorMonetizeQueue.length
								}),
								")"
							] })]
						})
					}), creatorMonetizeQueue.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-8 text-center text-sm text-slate-500 dark:text-slate-400",
						children: t.noMembersFound
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto",
						children: creatorMonetizeQueue.map(({ member, monetization, approved, requested, postsTotal, starsTotal }) => {
							const busy = approvalBusyUid === member.uid;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
										src: member.avatarUrl,
										name: member.displayName,
										size: "xs"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-x-1.5 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-slate-900 dark:text-white truncate",
													children: member.displayName
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
													verified: member.isVerified,
													label: t.verifiedAccount
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													className: "text-slate-400",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `font-bold ${approved ? "text-emerald-600 dark:text-emerald-400" : requested ? "text-amber-600 dark:text-amber-400" : "text-slate-500 dark:text-slate-400"}`,
													children: approved ? t.monetizeApprovedBadge : requested ? t.monetizePendingBadge : t.inProgressLabel
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													postsTotal,
													" ",
													t.criteriaPostsLabel
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-0.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 text-amber-500 fill-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														starsTotal.toLocaleString(),
														" ",
														t.starsCountLabel
													] })]
												}),
												monetization?.starsEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: "·"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-emerald-600 dark:text-emerald-400 font-medium",
													children: `${t.sendStarsBtn} ON`
												})] })
											]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busy,
									onClick: async () => {
										setApprovalBusyUid(member.uid);
										setActionNotice(null);
										try {
											await adminSetMonetizationApproval(member.uid, !approved);
											setActionNotice(!approved ? `${member.displayName}: ${t.monetizeApprovedBadge}` : `${member.displayName}: ${t.revokeCreatorBtn}`);
										} catch (err) {
											setActionNotice(err instanceof Error ? err.message : "Unable to update approval.");
										} finally {
											setApprovalBusyUid(null);
										}
									},
									className: `px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60 ${approved ? "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-red-300 hover:text-red-600" : "bg-emerald-600 hover:bg-emerald-700 text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: approved ? t.revokeCreatorBtn : t.approveCreatorBtn })]
								})]
							}, member.uid);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-4 h-4 text-[#1877F2]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								t.adminPayoutsTitle,
								" (",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular-nums",
									children: pendingPayoutCount
								}),
								")"
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-[11px]",
							children: [
								"all",
								"pending",
								"approved",
								"paid",
								"rejected"
							].map((statusKey) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPayoutFilter(statusKey),
								className: `px-2 py-1 rounded-md font-semibold capitalize cursor-pointer ${payoutFilter === statusKey ? "bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-xs" : "text-slate-600 dark:text-slate-400"}`,
								children: statusKey === "all" ? "All" : statusKey === "pending" ? t.payoutStatusPending : statusKey === "approved" ? t.payoutStatusApproved : statusKey === "paid" ? t.payoutStatusPaid : t.payoutStatusRejected
							}, statusKey))
						})]
					}), filteredPayoutRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-8 text-center text-sm text-slate-500 dark:text-slate-400",
						children: t.noPayoutsYet
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto",
						children: filteredPayoutRequests.map((req) => {
							const busy = payoutBusyId === req.id;
							const canReview = req.status === "pending" || req.status === "approved";
							const noteVal = payoutNotes[req.id] ?? req.adminNote ?? "";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-5 py-3.5 space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 space-y-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-x-2 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-slate-900 dark:text-white",
														children: req.creatorName
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														className: "text-slate-400",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-display font-bold text-sm text-emerald-600 dark:text-emerald-400 tabular-nums",
														children: formatMoney(req.amount, req.currency)
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-slate-600 dark:text-slate-300 tabular-nums",
												children: [
													req.payoutMethod.toUpperCase(),
													" · ",
													req.bankOrProvider,
													" · ",
													req.accountName,
													" (",
													req.accountNumber,
													")"
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-xs shrink-0",
											children: [
												req.status === "paid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.payoutStatusPaid })]
												}) : req.status === "approved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-[#1877F2] inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.payoutStatusApproved })]
												}) : req.status === "rejected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-red-600 dark:text-red-400 inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.payoutStatusRejected })]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.payoutStatusPending })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													className: "text-slate-400",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-500 dark:text-slate-400 tabular-nums",
													children: formatRelativeTime(req.createdAt, language)
												})
											]
										})]
									}),
									req.adminNote && !canReview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 dark:text-slate-400",
										children: req.adminNote
									}),
									canReview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: noteVal,
											onChange: (e) => setPayoutNotes((prev) => ({
												...prev,
												[req.id]: e.target.value
											})),
											maxLength: SCHEMA_LIMITS.PAYOUT_NOTE_MAX,
											placeholder: t.adminNotePlaceholder,
											className: "flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 shrink-0",
											children: [
												req.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy,
													onClick: async () => {
														setPayoutBusyId(req.id);
														try {
															await reviewPayoutRequest(req.id, "approved", currentUser.uid, noteVal);
														} catch (err) {
															setActionNotice(err instanceof Error ? err.message : "Unable to approve payout.");
														} finally {
															setPayoutBusyId(null);
														}
													},
													className: "px-2.5 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold cursor-pointer disabled:opacity-60",
													children: t.approvePayoutBtn
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy,
													onClick: async () => {
														setPayoutBusyId(req.id);
														try {
															await reviewPayoutRequest(req.id, "paid", currentUser.uid, noteVal);
														} catch (err) {
															setActionNotice(err instanceof Error ? err.message : "Unable to mark payout paid.");
														} finally {
															setPayoutBusyId(null);
														}
													},
													className: "px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60",
													children: t.markPaidBtn
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy,
													onClick: async () => {
														setPayoutBusyId(req.id);
														try {
															await reviewPayoutRequest(req.id, "rejected", currentUser.uid, noteVal);
														} catch (err) {
															setActionNotice(err instanceof Error ? err.message : "Unable to reject payout.");
														} finally {
															setPayoutBusyId(null);
														}
													},
													className: "px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-600 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer disabled:opacity-60",
													children: t.rejectPayoutBtn
												})
											]
										})]
									})
								]
							}, req.id);
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display font-bold text-base text-slate-900 dark:text-white",
							children: [
								t.incomingUsersTitle,
								" (",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular-nums",
									children: filteredMembers.length
								}),
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setMemberFilter("real"),
									className: `px-2.5 py-1 rounded-md font-semibold cursor-pointer ${memberFilter === "real" ? "bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-xs" : "text-slate-600 dark:text-slate-400"}`,
									children: [
										"Real (",
										realProfiles.length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setMemberFilter("verified"),
									className: `px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer ${memberFilter === "verified" ? "bg-white dark:bg-[#181F29] text-[#0866FF] shadow-xs" : "text-slate-600 dark:text-slate-400"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
										verified: true,
										size: "xs"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Verified (",
										verifiedCount,
										")"
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setMemberFilter("all"),
									className: `px-2.5 py-1 rounded-md font-semibold cursor-pointer ${memberFilter === "all" ? "bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-xs" : "text-slate-600 dark:text-slate-400"}`,
									children: [
										"All (",
										allProfiles.length,
										")"
									]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative w-full lg:w-72",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "search",
							value: memberSearch,
							onChange: (e) => setMemberSearch(e.target.value),
							placeholder: t.searchMembersPlaceholder,
							className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
						})]
					})]
				}), !loaded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 space-y-3",
					children: [
						1,
						2,
						3
					].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-10 rounded-lg bg-slate-100 dark:bg-slate-800/70" }, row))
				}) : filteredMembers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 text-center text-sm text-slate-500 dark:text-slate-400",
					children: t.noMembersFound
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-slate-900/40",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 whitespace-nowrap",
									children: t.colMember
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 whitespace-nowrap",
									children: t.colContact
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 whitespace-nowrap",
									children: t.colLocation
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 whitespace-nowrap",
									children: t.colGenderDob
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 whitespace-nowrap",
									children: t.colJoined
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 text-right whitespace-nowrap",
									children: t.colPosts
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 whitespace-nowrap",
									children: t.colStatus
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 text-right whitespace-nowrap",
									children: t.colActions
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100 dark:divide-slate-800 text-xs",
							children: filteredMembers.map((member) => {
								const priv = privateByUid.get(member.uid);
								const count = postCountByUid.get(member.uid) ?? 0;
								const isSelf = member.uid === currentUser.uid;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5 min-w-[160px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
													src: member.avatarUrl,
													name: member.displayName,
													size: "xs"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "font-semibold text-slate-900 dark:text-white flex items-center gap-1 truncate",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "truncate",
															children: member.displayName
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
															verified: member.isVerified,
															label: t.verifiedAccount
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] text-slate-500 dark:text-slate-400 truncate",
														children: ["@", member.handle]
													})]
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-0.5",
												children: [priv?.phoneNumber && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-semibold text-slate-900 dark:text-white tabular-nums",
													children: priv.phoneNumber
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: priv?.email || "—"
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap",
											children: member.location || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-medium text-slate-800 dark:text-slate-200",
													children: formatGenderLabel(member.gender)
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] tabular-nums text-slate-500 dark:text-slate-400",
													children: priv?.dateOfBirth || "—"
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap",
											children: formatJoinedDate(member)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap",
											children: count
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 whitespace-nowrap",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `font-medium ${member.isPublic ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`,
												children: member.isPublic ? t.statusPublic : t.statusHidden
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right whitespace-nowrap",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "inline-flex items-center gap-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														disabled: verifyBusyUid === member.uid,
														onClick: async () => {
															setVerifyBusyUid(member.uid);
															try {
																await setProfileVerified(member.uid, !member.isVerified);
															} catch (err) {
																setActionNotice(err instanceof Error ? err.message : "Unable to update verification.");
															} finally {
																setVerifyBusyUid(null);
															}
														},
														className: `px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${member.isVerified ? "border-[#0866FF]/40 bg-[#0866FF]/10 text-[#0866FF] hover:bg-[#0866FF]/15" : "border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
															verified: true,
															size: "xs"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: member.isVerified ? t.unverifyMember : t.verifyMember })]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => onOpenProfile(member.uid),
														className: "px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium inline-flex items-center gap-1 cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.viewProfile })]
													}),
													!isSelf && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setProfileVisibility(member.uid, !member.isPublic),
														className: "px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium inline-flex items-center gap-1 cursor-pointer",
														children: member.isPublic ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.hideProfile })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.showProfile })] })
													})
												]
											})
										})
									]
								}, member.uid);
							})
						})]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 py-4 border-b border-slate-200 dark:border-slate-800",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display font-bold text-base text-slate-900 dark:text-white",
						children: [
							t.recentPostsTitle,
							" (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: posts.length
							}),
							")"
						]
					})
				}), posts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 text-center text-sm text-slate-500 dark:text-slate-400",
					children: t.noPostsYet
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-slate-100 dark:divide-slate-800",
					children: posts.slice(0, 30).map((post) => {
						const liveAuthor = profileMap.get(post.authorId);
						const authorName = liveAuthor?.displayName || post.authorName;
						const authorAvatar = liveAuthor ? liveAuthor.avatarUrl : post.authorAvatar;
						const isEditingThis = editingPostId === post.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-5 py-3 space-y-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
										src: authorAvatar,
										name: authorName,
										size: "xs"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-slate-900 dark:text-white truncate",
													children: authorName
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													className: "text-slate-400",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-500 dark:text-slate-400 tabular-nums shrink-0",
													children: formatRelativeTime(post.createdAt, language)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													className: "text-slate-400",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-slate-500 dark:text-slate-400 tabular-nums shrink-0",
													children: [
														post.likesCount,
														" ",
														t.likesCount,
														" · ",
														post.commentsCount,
														" ",
														t.commentsCount
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5",
											children: post.content
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "shrink-0 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											if (isEditingThis) setEditingPostId(null);
											else {
												setEditingPostId(post.id);
												setEditPostContent(post.content);
												setEditPostLikes(String(post.likesCount ?? 0));
												setEditPostVisibility(post.visibility);
												setConfirmDeleteId(null);
											}
										},
										className: "px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.edit })]
									}), confirmDeleteId === post.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: async () => {
												await deletePost(post.id);
												setConfirmDeleteId(null);
											},
											className: "px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.delete })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setConfirmDeleteId(null),
											className: "px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 cursor-pointer",
											children: t.cancel
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setConfirmDeleteId(post.id),
										className: "px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-600 text-xs font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.delete })]
									})]
								})]
							}), isEditingThis && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: async (e) => {
									e.preventDefault();
									if (!editPostContent.trim() && !post.imageUrl && !post.videoUrl || savingPostEdit) return;
									setSavingPostEdit(true);
									try {
										const parsedLikes = Number(editPostLikes);
										await updatePost(post.id, {
											content: editPostContent,
											imageUrl: post.imageUrl,
											videoUrl: post.videoUrl || "",
											bgStyle: post.bgStyle || "none",
											visibility: editPostVisibility,
											feeling: post.feeling,
											location: post.location,
											...Number.isFinite(parsedLikes) ? { likesCount: parsedLikes } : {}
										});
										setEditingPostId(null);
										setActionNotice("Post updated.");
									} catch (err) {
										setActionNotice(err instanceof Error ? err.message : "Unable to update post.");
									} finally {
										setSavingPostEdit(false);
									}
								},
								className: "pl-9 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: editPostContent,
									onChange: (e) => setEditPostContent(e.target.value),
									rows: 3,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 0,
											max: 1e5,
											value: editPostLikes,
											onChange: (e) => setEditPostLikes(e.target.value),
											"aria-label": t.likesCount,
											className: "w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:text-white tabular-nums"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setEditPostVisibility((v) => v === "public" ? "private" : "public"),
											className: "px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer",
											children: editPostVisibility === "public" ? t.publicLabel : t.privateLabel
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setEditingPostId(null),
											className: "px-2.5 py-1 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
											children: t.cancel
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											disabled: savingPostEdit,
											className: "px-3 py-1 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold cursor-pointer disabled:opacity-60",
											children: t.save
										})]
									})]
								})]
							})]
						}, post.id);
					})
				})]
			})
		]
	});
}
export { AdminDashboard };
