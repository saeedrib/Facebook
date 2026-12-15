import { $ as SCHEMA_LIMITS, Dt as Lock, Gt as createLucideIcon, Kt as require_react, N as saveMonetizationProfile, Nt as Film, Ot as LoaderCircle, Rt as CircleCheck, Ut as BadgeDollarSign, W as subscribeMonetizationProfile, Wt as ArrowLeft, f as VerifiedBadge, h as TRANSLATIONS, ht as Sparkles, j as requestMonetizationReview, l as Avatar, m as require_jsx_runtime, mt as Star, q as subscribeUserPayoutRequests, qt as __toESM, r as formatRelativeTime, st as Video, x as createPayoutRequest, yt as ShieldCheck } from "./index-DN7yHfsI.js";
import { n as Clock, r as CircleX, t as Wallet } from "./wallet-D0BuDlB7.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Crown = createLucideIcon("crown", [["path", {
	d: "M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z",
	key: "1vdc57"
}], ["path", {
	d: "M5 21h14",
	key: "11awu3"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Landmark = createLucideIcon("landmark", [
	["path", {
		d: "M10 18v-7",
		key: "wt116b"
	}],
	["path", {
		d: "M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z",
		key: "1m329m"
	}],
	["path", {
		d: "M14 18v-7",
		key: "vav6t3"
	}],
	["path", {
		d: "M18 18v-7",
		key: "aexdmj"
	}],
	["path", {
		d: "M3 22h18",
		key: "8prr45"
	}],
	["path", {
		d: "M6 18v-7",
		key: "1ivflk"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var TrendingUp = createLucideIcon("trending-up", [["path", {
	d: "M16 7h6v6",
	key: "box55l"
}], ["path", {
	d: "m22 7-8.5 8.5-5-5L2 17",
	key: "1t1m79"
}]]);
// src/components/MonetizeView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var NGN_PER_USD = 1500;
var NGN_PER_STAR = 15;
function MonetizeView({ currentUser, posts, stories, friendships, language, canGoBack, onBack }) {
	const t = TRANSLATIONS[language];
	const [monetization, setMonetization] = (0, import_react.useState)(null);
	const [payoutRequests, setPayoutRequests] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [starsEnabled, setStarsEnabled] = (0, import_react.useState)(false);
	const [reelsAdsEnabled, setReelsAdsEnabled] = (0, import_react.useState)(false);
	const [inStreamAdsEnabled, setInStreamAdsEnabled] = (0, import_react.useState)(false);
	const [bonusEnabled, setBonusEnabled] = (0, import_react.useState)(false);
	const [subscriptionsEnabled, setSubscriptionsEnabled] = (0, import_react.useState)(false);
	const [payoutMethod, setPayoutMethod] = (0, import_react.useState)("bank");
	const [currency, setCurrency] = (0, import_react.useState)("NGN");
	const [bankOrProvider, setBankOrProvider] = (0, import_react.useState)("");
	const [accountName, setAccountName] = (0, import_react.useState)(currentUser.displayName);
	const [accountNumber, setAccountNumber] = (0, import_react.useState)("");
	const [withdrawAmount, setWithdrawAmount] = (0, import_react.useState)("");
	const [submittingPayout, setSubmittingPayout] = (0, import_react.useState)(false);
	const [requestingReview, setRequestingReview] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [togglingKey, setTogglingKey] = (0, import_react.useState)(null);
	const [saveMessage, setSaveMessage] = (0, import_react.useState)(null);
	const [payoutMessage, setPayoutMessage] = (0, import_react.useState)(null);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setLoading(true);
		const unsubProfile = subscribeMonetizationProfile(currentUser.uid, (data) => {
			setMonetization(data);
			if (data) {
				setStarsEnabled(data.starsEnabled);
				setReelsAdsEnabled(data.reelsAdsEnabled);
				setInStreamAdsEnabled(data.inStreamAdsEnabled);
				setBonusEnabled(data.bonusEnabled);
				setSubscriptionsEnabled(data.subscriptionsEnabled);
				setPayoutMethod(data.payoutMethod);
				setCurrency(data.currency);
				setBankOrProvider(data.bankOrProvider);
				setAccountName(data.accountName || currentUser.displayName);
				setAccountNumber(data.accountNumber);
			}
			setLoading(false);
		});
		const unsubPayouts = subscribeUserPayoutRequests(currentUser.uid, setPayoutRequests);
		return () => {
			unsubProfile();
			unsubPayouts();
		};
	}, [currentUser.uid, currentUser.displayName]);
	const isAdminApproved = Boolean(monetization?.adminApproved || currentUser.monetizationApproved);
	const approvalRequested = Boolean(monetization?.approvalRequested);
	const metrics = (0, import_react.useMemo)(() => {
		const myPosts = posts.filter((p) => p.authorId === currentUser.uid);
		const myStories = stories.filter((s) => s.authorId === currentUser.uid);
		const acceptedFriends = friendships.filter((f) => f.status === "accepted").length;
		const totalLikes = myPosts.reduce((sum, p) => sum + (p.likesCount || 0), 0);
		const totalComments = myPosts.reduce((sum, p) => sum + (p.commentsCount || 0), 0);
		const totalShares = myPosts.reduce((sum, p) => sum + (p.sharesCount || 0), 0);
		const totalStars = myPosts.reduce((sum, p) => sum + (p.starsCount || 0), 0);
		const totalEngagement = totalLikes + totalComments + totalShares;
		const videoPostsCount = myPosts.filter((p) => Boolean(p.videoUrl)).length;
		return {
			postsCount: myPosts.length,
			storiesCount: myStories.length,
			videoPostsCount,
			friendsCount: acceptedFriends,
			totalLikes,
			totalComments,
			totalShares,
			totalStars,
			totalEngagement
		};
	}, [
		posts,
		stories,
		friendships,
		currentUser.uid
	]);
	const activeProgramsCount = [
		starsEnabled,
		reelsAdsEnabled,
		inStreamAdsEnabled,
		bonusEnabled,
		subscriptionsEnabled
	].filter(Boolean).length;
	const programs = [
		{
			key: "starsEnabled",
			stage: 1,
			title: t.starsTitle,
			description: t.starsDesc,
			icon: Star,
			accent: "text-amber-600 dark:text-amber-400 bg-amber-500/12",
			enabled: starsEnabled,
			criteria: [
				{
					label: t.criteriaPostsLabel,
					current: metrics.postsCount,
					target: 15
				},
				{
					label: t.criteriaFriendsLabel,
					current: metrics.friendsCount,
					target: 10
				},
				{
					label: t.criteriaEngagementLabel,
					current: metrics.totalEngagement,
					target: 500
				}
			]
		},
		{
			key: "reelsAdsEnabled",
			stage: 2,
			title: t.reelsAdsTitle,
			description: t.reelsAdsDesc,
			icon: Film,
			accent: "text-rose-600 dark:text-rose-400 bg-rose-500/12",
			enabled: reelsAdsEnabled,
			criteria: [
				{
					label: t.criteriaPostsLabel,
					current: metrics.postsCount,
					target: 25
				},
				{
					label: t.criteriaVideosStoriesLabel,
					current: metrics.videoPostsCount + metrics.storiesCount,
					target: 10
				},
				{
					label: t.criteriaEngagementLabel,
					current: metrics.totalEngagement,
					target: 2e3
				},
				{
					label: t.criteriaFriendsLabel,
					current: metrics.friendsCount,
					target: 15
				}
			]
		},
		{
			key: "bonusEnabled",
			stage: 3,
			title: t.bonusTitle,
			description: t.bonusDesc,
			icon: Sparkles,
			accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/12",
			enabled: bonusEnabled,
			criteria: [
				{
					label: t.criteriaPostsLabel,
					current: metrics.postsCount,
					target: 35
				},
				{
					label: t.criteriaEngagementLabel,
					current: metrics.totalEngagement,
					target: 5e3
				},
				{
					label: t.criteriaFriendsLabel,
					current: metrics.friendsCount,
					target: 25
				}
			],
			nextTierHint: metrics.postsCount >= 75 && metrics.totalEngagement >= 25e3 && metrics.friendsCount >= 50 ? `${t.eliteTierLabel}: ${metrics.postsCount}/150 ${t.criteriaPostsLabel} · ${metrics.totalEngagement.toLocaleString()}/75,000 ${t.criteriaEngagementLabel}` : `${t.tier2BonusLabel}: ${metrics.postsCount}/75 ${t.criteriaPostsLabel} · ${metrics.totalEngagement.toLocaleString()}/25,000 ${t.criteriaEngagementLabel} · ${metrics.friendsCount}/50 ${t.criteriaFriendsLabel}`
		},
		{
			key: "inStreamAdsEnabled",
			stage: 4,
			title: t.inStreamAdsTitle,
			description: t.inStreamAdsDesc,
			icon: Video,
			accent: "text-[#1877F2] bg-[#1877F2]/12",
			enabled: inStreamAdsEnabled,
			criteria: [
				{
					label: t.criteriaPostsLabel,
					current: metrics.postsCount,
					target: 50
				},
				{
					label: t.criteriaVideoPostsLabel,
					current: metrics.videoPostsCount,
					target: 15
				},
				{
					label: t.criteriaEngagementLabel,
					current: metrics.totalEngagement,
					target: 12e3
				},
				{
					label: t.criteriaFriendsLabel,
					current: metrics.friendsCount,
					target: 35
				}
			]
		},
		{
			key: "subscriptionsEnabled",
			stage: 5,
			title: t.subscriptionsTitle,
			description: t.subscriptionsDesc,
			icon: Crown,
			accent: "text-purple-600 dark:text-purple-400 bg-purple-500/12",
			enabled: subscriptionsEnabled,
			criteria: [
				{
					label: t.criteriaPostsLabel,
					current: metrics.postsCount,
					target: 80
				},
				{
					label: t.criteriaEngagementLabel,
					current: metrics.totalEngagement,
					target: 3e4
				},
				{
					label: t.criteriaFriendsLabel,
					current: metrics.friendsCount,
					target: 60
				}
			]
		}
	];
	const eligibleStagesCount = programs.filter((p) => p.criteria.every((c) => c.current >= c.target)).length;
	const creatorTier = (0, import_react.useMemo)(() => {
		if (eligibleStagesCount >= 5) return {
			label: t.levelPartner,
			multiplier: 2,
			nextTarget: `${t.eliteTierLabel}: 150 ${t.criteriaPostsLabel} · 75,000 ${t.criteriaEngagementLabel}`
		};
		if (eligibleStagesCount >= 3) return {
			label: t.levelPro,
			multiplier: 1.5,
			nextTarget: `80 ${t.criteriaPostsLabel} · 30,000 ${t.criteriaEngagementLabel} · 60 ${t.criteriaFriendsLabel}`
		};
		if (eligibleStagesCount >= 1) return {
			label: t.levelPublisher,
			multiplier: 1.25,
			nextTarget: `35 ${t.criteriaPostsLabel} · 5,000 ${t.criteriaEngagementLabel} · 25 ${t.criteriaFriendsLabel}`
		};
		return {
			label: t.levelRising,
			multiplier: 1,
			nextTarget: `15 ${t.criteriaPostsLabel} · 500 ${t.criteriaEngagementLabel} · 10 ${t.criteriaFriendsLabel}`
		};
	}, [eligibleStagesCount, t]);
	const financials = (0, import_react.useMemo)(() => {
		const starsEarnedNgn = metrics.totalStars * NGN_PER_STAR;
		const totalEarnedNgn = starsEarnedNgn + (activeProgramsCount === 0 ? 0 : Math.round((metrics.totalEngagement * 18 + metrics.postsCount * 150 + metrics.storiesCount * 100 + metrics.friendsCount * 80) * (activeProgramsCount * .3) * creatorTier.multiplier));
		const lockedOrPaidNgn = payoutRequests.reduce((sum, req) => {
			if (req.status === "rejected") return sum;
			return sum + (req.currency === "USD" ? req.amount * NGN_PER_USD : req.amount);
		}, 0);
		const availableNgn = Math.max(0, totalEarnedNgn - lockedOrPaidNgn);
		const convert = (ngnVal) => currency === "USD" ? Number((ngnVal / NGN_PER_USD).toFixed(2)) : Math.round(ngnVal);
		return {
			totalEarned: convert(totalEarnedNgn),
			starsRevenue: convert(starsEarnedNgn),
			lockedOrPaid: convert(lockedOrPaidNgn),
			availableBalance: convert(availableNgn)
		};
	}, [
		activeProgramsCount,
		metrics,
		payoutRequests,
		currency,
		creatorTier.multiplier
	]);
	const formatMoney = (amount, targetCurrency = currency) => {
		try {
			return new Intl.NumberFormat(targetCurrency === "NGN" ? "en-NG" : "en-US", {
				style: "currency",
				currency: targetCurrency,
				maximumFractionDigits: targetCurrency === "NGN" ? 0 : 2
			}).format(amount);
		} catch {
			return `${targetCurrency === "NGN" ? "₦" : "$"}${amount.toLocaleString()}`;
		}
	};
	const minPayoutAmount = currency === "NGN" ? 5e3 : 5;
	const hasSavedAccount = Boolean(monetization?.bankOrProvider?.trim() && monetization?.accountName?.trim() && monetization?.accountNumber?.trim());
	const persistState = async (overrides) => {
		await saveMonetizationProfile(currentUser.uid, {
			starsEnabled: overrides?.starsEnabled ?? starsEnabled,
			reelsAdsEnabled: overrides?.reelsAdsEnabled ?? reelsAdsEnabled,
			inStreamAdsEnabled: overrides?.inStreamAdsEnabled ?? inStreamAdsEnabled,
			bonusEnabled: overrides?.bonusEnabled ?? bonusEnabled,
			subscriptionsEnabled: overrides?.subscriptionsEnabled ?? subscriptionsEnabled,
			payoutMethod,
			bankOrProvider,
			accountName,
			accountNumber,
			currency
		});
	};
	const handleToggleProgram = async (key, currentVal, canEnable) => {
		if (togglingKey || saving) return;
		const nextVal = !currentVal;
		if (nextVal && !canEnable) {
			setErrorMessage(t.completeMilestonesHint);
			return;
		}
		setErrorMessage(null);
		setSaveMessage(null);
		setTogglingKey(key);
		if (key === "starsEnabled") setStarsEnabled(nextVal);
		if (key === "reelsAdsEnabled") setReelsAdsEnabled(nextVal);
		if (key === "inStreamAdsEnabled") setInStreamAdsEnabled(nextVal);
		if (key === "bonusEnabled") setBonusEnabled(nextVal);
		if (key === "subscriptionsEnabled") setSubscriptionsEnabled(nextVal);
		try {
			await persistState({ [key]: nextVal });
		} catch (err) {
			if (key === "starsEnabled") setStarsEnabled(currentVal);
			if (key === "reelsAdsEnabled") setReelsAdsEnabled(currentVal);
			if (key === "inStreamAdsEnabled") setInStreamAdsEnabled(currentVal);
			if (key === "bonusEnabled") setBonusEnabled(currentVal);
			if (key === "subscriptionsEnabled") setSubscriptionsEnabled(currentVal);
			setErrorMessage(err instanceof Error ? err.message : "Unable to save program setting.");
		} finally {
			setTogglingKey(null);
		}
	};
	const handleRequestReview = async () => {
		if (requestingReview || isAdminApproved) return;
		setErrorMessage(null);
		setSaveMessage(null);
		setRequestingReview(true);
		try {
			await requestMonetizationReview(currentUser.uid, currentUser.displayName);
			setSaveMessage(t.reviewRequestedStatus);
		} catch (err) {
			setErrorMessage(err instanceof Error ? err.message : "Unable to request review.");
		} finally {
			setRequestingReview(false);
		}
	};
	const handleSavePayout = async (e) => {
		e.preventDefault();
		if (saving) return;
		setErrorMessage(null);
		setSaveMessage(null);
		setSaving(true);
		try {
			await persistState();
			setSaveMessage(t.payoutSavedMsg);
		} catch (err) {
			setErrorMessage(err instanceof Error ? err.message : "Unable to save payout details.");
		} finally {
			setSaving(false);
		}
	};
	const handleSubmitPayoutRequest = async (e) => {
		e.preventDefault();
		if (submittingPayout) return;
		setErrorMessage(null);
		setPayoutMessage(null);
		if (!hasSavedAccount || !monetization) {
			setErrorMessage(t.payoutNeedAccountErr);
			return;
		}
		const parsed = Number(withdrawAmount);
		if (!Number.isFinite(parsed) || parsed < minPayoutAmount) {
			setErrorMessage(t.payoutMinErr);
			return;
		}
		if (parsed > financials.availableBalance) {
			setErrorMessage(t.payoutInsufficientErr);
			return;
		}
		setSubmittingPayout(true);
		try {
			await createPayoutRequest(currentUser, {
				amount: parsed,
				currency,
				payoutMethod: monetization.payoutMethod,
				bankOrProvider: monetization.bankOrProvider,
				accountName: monetization.accountName,
				accountNumber: monetization.accountNumber
			});
			setWithdrawAmount("");
			setPayoutMessage(t.payoutSubmittedMsg);
		} catch (err) {
			setErrorMessage(err instanceof Error ? err.message : "Unable to submit payout request.");
		} finally {
			setSubmittingPayout(false);
		}
	};
	const getStatusDisplay = (status) => {
		if (status === "paid") return {
			label: t.payoutStatusPaid,
			icon: CircleCheck,
			color: "text-emerald-600 dark:text-emerald-400"
		};
		if (status === "approved") return {
			label: t.payoutStatusApproved,
			icon: ShieldCheck,
			color: "text-[#1877F2]"
		};
		if (status === "rejected") return {
			label: t.payoutStatusRejected,
			icon: CircleX,
			color: "text-red-600 dark:text-red-400"
		};
		return {
			label: t.payoutStatusPending,
			icon: Clock,
			color: "text-amber-600 dark:text-amber-400"
		};
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[960px] mx-auto space-y-5 pb-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 min-w-0",
						children: [
							canGoBack && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onBack,
								"aria-label": t.backToList,
								className: "w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-11 h-11 rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeDollarSign, { className: "w-6 h-6" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight truncate",
									children: t.monetizeTitle
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-600 dark:text-slate-400",
									children: t.monetizeSubtitle
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
							src: currentUser.avatarUrl,
							name: currentUser.displayName,
							size: "xs"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: currentUser.displayName }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
								verified: currentUser.isVerified,
								label: t.verifiedAccount
							})]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-gradient-to-br from-emerald-500/12 to-teal-500/5 border border-emerald-500/20 p-4 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.availableBalanceLabel })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums",
									children: formatMoney(financials.availableBalance)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 tabular-nums",
									children: [
										t.estimatedEarnings,
										": ",
										formatMoney(financials.totalEarned)
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide",
									children: t.totalPaidPendingLabel
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums",
									children: formatMoney(financials.lockedOrPaid)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 tabular-nums",
									children: [
										payoutRequests.length,
										" ",
										t.payoutHistoryTitle.toLowerCase()
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3.5 h-3.5 text-amber-500 fill-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.starsRevenueLabel })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums",
									children: metrics.totalStars.toLocaleString()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 tabular-nums",
									children: [
										formatMoney(financials.starsRevenue),
										" · ",
										metrics.totalEngagement.toLocaleString(),
										" ",
										t.criteriaEngagementLabel
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-3.5 h-3.5 text-[#1877F2]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.activeToolsLabel })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums",
									children: [activeProgramsCount, " / 5"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-slate-500 dark:text-slate-400",
									children: isAdminApproved ? t.adminApprovedStatus : approvalRequested ? t.reviewRequestedStatus : `${metrics.postsCount} ${t.criteriaPostsLabel} · ${metrics.friendsCount} ${t.criteriaFriendsLabel}`
								})
							]
						})
					]
				})]
			}),
			errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs font-medium text-red-700 dark:text-red-300",
				children: errorMessage
			}),
			saveMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saveMessage })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display font-bold text-lg text-slate-900 dark:text-white",
									children: t.monetizeToolsHeading
								}), loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin text-[#1877F2]" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 dark:text-slate-400",
								children: isAdminApproved ? t.adminApprovedStatus : t.allCriteriaRequiredHint
							})]
						}), !isAdminApproved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: approvalRequested || requestingReview,
							onClick: handleRequestReview,
							className: `px-4 py-2 min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default ${approvalRequested ? "bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/30" : "border border-[#1877F2] text-[#1877F2] hover:bg-[#1877F2]/10"}`,
							children: [requestingReview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: approvalRequested ? t.reviewRequestedStatus : t.requestReviewBtn })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-gradient-to-r from-[#1877F2]/10 via-indigo-500/8 to-emerald-500/10 border border-[#1877F2]/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold uppercase tracking-wide text-[#1877F2]",
									children: t.creatorLevelLabel
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display font-extrabold text-base sm:text-lg text-slate-900 dark:text-white",
									children: creatorTier.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300 tabular-nums",
									children: [
										t.nextHarderStageLabel,
										": ",
										creatorTier.nextTarget
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "shrink-0 text-left sm:text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-500 dark:text-slate-400",
								children: t.bonusMultiplierLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-display font-extrabold text-xl text-emerald-600 dark:text-emerald-400 tabular-nums",
								children: [creatorTier.multiplier.toFixed(2), "x"]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: programs.map((item) => {
							const Icon = item.icon;
							const busy = togglingKey === item.key;
							const isEligible = item.criteria.every((c) => c.current >= c.target);
							const rawPct = Math.round(item.criteria.reduce((acc, c) => acc + Math.min(1, c.current / c.target), 0) / item.criteria.length * 100);
							const progressPct = isEligible ? 100 : Math.min(99, rawPct);
							const canEnable = isEligible || isAdminApproved;
							const locked = !item.enabled && !canEnable;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60 dark:bg-slate-900/40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3.5 min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.accent}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-5 h-5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-x-2 gap-y-0.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums",
														children: ["#", item.stage]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "font-display font-bold text-base text-slate-900 dark:text-white",
														children: item.title
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														className: "text-slate-400",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `text-xs font-bold ${item.enabled ? "text-emerald-600 dark:text-emerald-400" : canEnable ? "text-[#1877F2]" : "text-slate-500 dark:text-slate-400"}`,
														children: item.enabled ? t.activeLabel : isEligible ? t.eligibleLabel : isAdminApproved ? t.adminApprovedStatus : t.inProgressLabel
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-slate-600 dark:text-slate-300 leading-snug",
												children: item.description
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: `h-full rounded-full transition-all duration-300 ${item.enabled || isEligible ? "bg-emerald-500" : "bg-[#1877F2]"}`,
															style: { width: `${progressPct}%` }
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1",
														children: item.criteria.map((crit) => {
															const met = crit.current >= crit.target;
															return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: `flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg border tabular-nums ${met ? "bg-emerald-500/8 border-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-semibold" : "bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"}`,
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "inline-flex items-center gap-1.5 truncate",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: `w-3.5 h-3.5 shrink-0 ${met ? "text-emerald-500" : "text-slate-300 dark:text-slate-600"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "truncate",
																		children: crit.label
																	})]
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "shrink-0 font-bold",
																	children: [
																		crit.current.toLocaleString(),
																		"/",
																		crit.target.toLocaleString()
																	]
																})]
															}, crit.label);
														})
													}),
													item.nextTierHint && (isEligible || item.enabled) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 pt-0.5 tabular-nums",
														children: item.nextTierHint
													})
												]
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busy || saving || locked,
									onClick: () => handleToggleProgram(item.key, item.enabled, canEnable),
									className: `px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors shrink-0 inline-flex items-center justify-center gap-1.5 ${locked ? "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed" : item.enabled ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-60" : "bg-[#1877F2] hover:bg-[#166FE5] text-white cursor-pointer disabled:opacity-60"}`,
									children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }) : locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4" }) : item.enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: locked ? t.lockedUntilEligible : item.enabled ? t.disableToolBtn : t.enableToolBtn })]
								})]
							}, item.key);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-10 h-10 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-5 h-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display font-bold text-lg text-slate-900 dark:text-white",
								children: t.requestPayoutTitle
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-slate-600 dark:text-slate-400 tabular-nums",
								children: [
									t.availableBalanceLabel,
									": ",
									formatMoney(financials.availableBalance)
								]
							})] })]
						}),
						payoutMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: payoutMessage })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-slate-700 dark:text-slate-200",
								children: hasSavedAccount && monetization ? `${monetization.payoutMethod.toUpperCase()} · ${monetization.bankOrProvider}` : t.payoutNeedAccountErr
							}), hasSavedAccount && monetization && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-slate-500 dark:text-slate-400 tabular-nums",
								children: [
									monetization.accountName,
									" · ",
									monetization.accountNumber
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmitPayoutRequest,
							className: "space-y-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 mb-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
										children: [
											t.withdrawAmountLabel,
											" (",
											currency,
											")"
										]
									}), financials.availableBalance >= minPayoutAmount && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setWithdrawAmount(String(financials.availableBalance)),
										className: "text-xs font-semibold text-[#1877F2] hover:underline cursor-pointer tabular-nums",
										children: [
											"Max (",
											formatMoney(financials.availableBalance),
											")"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: minPayoutAmount,
									step: currency === "USD" ? "0.01" : "1",
									value: withdrawAmount,
									onChange: (e) => setWithdrawAmount(e.target.value),
									placeholder: currency === "NGN" ? "5000" : "5.00",
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2] tabular-nums"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 mt-1",
									children: t.payoutMinErr
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: submittingPayout || !hasSavedAccount,
								className: "w-full px-5 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer",
								children: [submittingPayout && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.submitPayoutBtn })]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-xl bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, { className: "w-5 h-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display font-bold text-lg text-slate-900 dark:text-white",
							children: t.payoutSetupTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-slate-600 dark:text-slate-400",
							children: t.payoutSetupSubtitle
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSavePayout,
						className: "space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5",
									children: t.payoutMethodLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: payoutMethod,
									onChange: (e) => setPayoutMethod(e.target.value),
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "bank",
											children: "Bank Transfer"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "opay",
											children: "OPay Wallet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "palmpay",
											children: "PalmPay Wallet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "paypal",
											children: "PayPal"
										})
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5",
									children: t.payoutCurrencyLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: currency,
									onChange: (e) => setCurrency(e.target.value),
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "NGN",
										children: "NGN (₦ Nigerian Naira)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "USD",
										children: "USD ($ US Dollar)"
									})]
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5",
								children: t.payoutProviderLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: bankOrProvider,
								onChange: (e) => setBankOrProvider(e.target.value),
								maxLength: SCHEMA_LIMITS.PAYOUT_PROVIDER_MAX,
								placeholder: "e.g. Access Bank, OPay",
								className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5",
									children: t.payoutAccountNameLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: accountName,
									onChange: (e) => setAccountName(e.target.value),
									maxLength: SCHEMA_LIMITS.PAYOUT_ACCOUNT_NAME_MAX,
									placeholder: currentUser.displayName,
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5",
									children: t.payoutAccountNumberLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: accountNumber,
									onChange: (e) => setAccountNumber(e.target.value),
									maxLength: SCHEMA_LIMITS.PAYOUT_ACCOUNT_NUMBER_MAX,
									placeholder: "0123456789 / email",
									className: "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: saving,
								className: "w-full px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer",
								children: [saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.savePayoutBtn })]
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display font-bold text-base text-slate-900 dark:text-white",
						children: [
							t.payoutHistoryTitle,
							" (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: payoutRequests.length
							}),
							")"
						]
					})
				}), payoutRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 text-center text-sm text-slate-500 dark:text-slate-400",
					children: t.noPayoutsYet
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-slate-100 dark:divide-slate-800",
					children: payoutRequests.map((req) => {
						const statusUi = getStatusDisplay(req.status);
						const StatusIcon = statusUi.icon;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-0.5 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-x-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-display font-bold text-slate-900 dark:text-white tabular-nums",
											children: formatMoney(req.amount, req.currency)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											className: "text-slate-400",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-slate-600 dark:text-slate-300 truncate",
											children: [
												req.payoutMethod.toUpperCase(),
												" · ",
												req.bankOrProvider,
												" (",
												req.accountNumber,
												")"
											]
										})
									]
								}), req.adminNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400",
									children: req.adminNote
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 shrink-0 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `font-bold inline-flex items-center gap-1 ${statusUi.color}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusIcon, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusUi.label })]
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
						}, req.id);
					})
				})]
			})
		]
	});
}
export { MonetizeView };
