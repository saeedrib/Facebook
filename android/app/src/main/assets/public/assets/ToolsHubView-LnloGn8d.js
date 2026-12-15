import { At as House, Ft as Download, Ht as Briefcase, It as Copy, Kt as require_react, Mt as Flag, Pt as ExternalLink, Tt as MessageCircle, Ut as BadgeDollarSign, Vt as CalendarDays, a as getShareableAppUrl, bt as Share2, ct as Users, d as SafeImage, f as VerifiedBadge, h as TRANSLATIONS, it as PROMO_MEDIA_KIT, kt as Layers, l as Avatar, lt as User, m as require_jsx_runtime, ot as Wrench, pt as Store, qt as __toESM, u as ImageLightbox, vt as Shield, xt as Send, zt as Check } from "./index-DbMbTO_U.js";
import { t as Eye } from "./eye-DcleYEGm.js";
// src/components/ToolsHubView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function ToolsHubView({ profile, language, isAdmin, counts, onSelectTab }) {
	const t = TRANSLATIONS[language];
	const [selectedAssetId, setSelectedAssetId] = (0, import_react.useState)("cover");
	const [captionLang, setCaptionLang] = (0, import_react.useState)(language === "ha" ? "ha" : "en");
	const [posterOpen, setPosterOpen] = (0, import_react.useState)(false);
	const [downloaded, setDownloaded] = (0, import_react.useState)(false);
	const [captionCopied, setCaptionCopied] = (0, import_react.useState)(false);
	const selectedAsset = PROMO_MEDIA_KIT.find((item) => item.id === selectedAssetId) ?? PROMO_MEDIA_KIT[0];
	const shareAppUrl = getShareableAppUrl();
	const defaultCaptions = (0, import_react.useMemo)(() => ({
		ha: `Ku shigo *All In One* — sabon dandalin sada zumunta na zamani inda komai yake a wuri guda!\n\n- Labarai, Hotuna & Stories\n- Bidiyo & Reels na waya\n- Abokai da Saƙonni na gaggawa\n- Kasuwa, Sana'o'i, Ayyuka & Taro\n- Tsarin Monetize da Stars ga masu wallafa labarai\n\nShiga kyauta yanzu:\n${shareAppUrl}`,
		en: `Join *All In One* — the smart social super-app bringing everything together in one place!\n\n- Posts, Photos & Stories\n- Videos & Phone Reels\n- Friends & Real-Time Chat\n- Marketplace, Services, Jobs & Events\n- Creator Monetization & Stars\n\nJoin free today:\n${shareAppUrl}`
	}), [shareAppUrl]);
	const [customCaption, setCustomCaption] = (0, import_react.useState)(null);
	const activeCaption = customCaption ?? defaultCaptions[captionLang];
	const handleSelectCaptionLang = (nextLang) => {
		setCaptionLang(nextLang);
		setCustomCaption(null);
		setCaptionCopied(false);
	};
	const formatLabels = {
		cover: t.promoFormatCover,
		status: t.promoFormatStatus,
		square: t.promoFormatSquare,
		poster: t.promoFormatPoster
	};
	const handleDownloadAsset = async () => {
		try {
			const blob = await (await fetch(selectedAsset.src)).blob();
			const objectUrl = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = objectUrl;
			link.download = selectedAsset.filename;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
		} catch {
			const link = document.createElement("a");
			link.href = selectedAsset.src;
			link.download = selectedAsset.filename;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
		}
		setDownloaded(true);
		setTimeout(() => setDownloaded(false), 2400);
	};
	const handleCopyCaption = async () => {
		if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) await navigator.clipboard.writeText(activeCaption).catch(() => {});
		setCaptionCopied(true);
		setTimeout(() => setCaptionCopied(false), 2400);
	};
	const handleShareCreative = async () => {
		try {
			if (navigator.share) {
				const blob = await (await fetch(selectedAsset.src)).blob();
				const file = new File([blob], selectedAsset.filename, { type: blob.type || "image/jpeg" });
				if (navigator.canShare && navigator.canShare({ files: [file] })) {
					await navigator.share({
						title: "All In One",
						text: activeCaption,
						files: [file]
					});
					return;
				}
				await navigator.share({
					title: "All In One",
					text: activeCaption,
					url: shareAppUrl
				});
				return;
			}
		} catch {}
		await handleDownloadAsset();
	};
	const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(activeCaption)}`;
	const tiles = [
		{
			id: "feed",
			label: t.navHome,
			icon: House,
			accent: "text-[#1877F2] bg-[#1877F2]/10"
		},
		{
			id: "groups",
			label: t.navGroups,
			icon: Layers,
			accent: "text-violet-600 dark:text-violet-400 bg-violet-500/12",
			count: counts.groups
		},
		{
			id: "monetize",
			label: t.navMonetize,
			icon: BadgeDollarSign,
			accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/12"
		},
		{
			id: "market",
			label: t.navMarket,
			icon: Store,
			accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
			count: counts.market
		},
		{
			id: "services",
			label: t.navServices,
			icon: Wrench,
			accent: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
			count: counts.services
		},
		{
			id: "jobs",
			label: t.navJobs,
			icon: Briefcase,
			accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
			count: counts.jobs
		},
		{
			id: "events",
			label: t.navEvents,
			icon: CalendarDays,
			accent: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
			count: counts.events
		},
		{
			id: "pages",
			label: t.navPages,
			icon: Flag,
			accent: "text-orange-600 dark:text-orange-400 bg-orange-500/10",
			count: counts.pages
		},
		{
			id: "friends",
			label: t.navFriends,
			icon: Users,
			accent: "text-[#1877F2] bg-[#1877F2]/10",
			count: counts.pendingFriends
		},
		{
			id: "messages",
			label: t.navMessages,
			icon: MessageCircle,
			accent: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10"
		},
		{
			id: "profile",
			label: t.navProfile,
			icon: User,
			accent: "text-slate-700 dark:text-slate-200 bg-slate-500/10"
		}
	];
	if (isAdmin) tiles.push({
		id: "admin",
		label: t.navAdmin,
		icon: Shield,
		accent: "text-[#1877F2] bg-[#1877F2]/10"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[920px] mx-auto space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white",
						children: t.toolsTitle
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base text-slate-600 dark:text-slate-400 max-w-xl",
						children: t.toolsSubtitle
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onSelectTab("profile"),
					className: "flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 hover:border-[#1877F2] transition-colors text-left cursor-pointer shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
						src: profile.avatarUrl,
						name: profile.displayName,
						size: "sm"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-base font-semibold text-slate-900 dark:text-white flex items-center gap-1 truncate",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: profile.displayName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
								verified: profile.isVerified,
								label: t.verifiedAccount
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-slate-500 dark:text-slate-400 truncate",
							children: ["@", profile.handle]
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4",
				children: tiles.map((tile) => {
					const Icon = tile.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onSelectTab(tile.id),
						className: "group relative bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 hover:border-[#1877F2] dark:hover:border-[#1877F2] rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-center transition-all cursor-pointer active:scale-[0.98]",
						children: [
							tile.count !== void 0 && tile.count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute top-3 right-3 text-sm font-bold tabular-nums text-[#1877F2]",
								children: tile.count
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${tile.accent}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-7 h-7" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display font-bold text-base sm:text-[17px] text-slate-900 dark:text-white",
								children: tile.label
							})
						]
					}, tile.id);
				})
			}),
			isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white",
								children: t.promoKitTitle
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl",
								children: t.promoKitSubtitle
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "/download.html",
							target: "_blank",
							rel: "noopener noreferrer",
							className: "px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [t.downloadAppBtn, " (APK Page)"] })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "tablist",
						"aria-label": t.promoKitTitle,
						className: "flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl w-fit",
						children: PROMO_MEDIA_KIT.map((asset) => {
							const active = asset.id === selectedAsset.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								role: "tab",
								"aria-selected": active,
								onClick: () => {
									setSelectedAssetId(asset.id);
									setDownloaded(false);
								},
								className: `px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${active ? "bg-white dark:bg-[#181F29] text-[#1877F2] shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
								children: formatLabels[asset.id]
							}, asset.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-6 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setPosterOpen(true),
								"aria-label": t.viewPosterBtn,
								className: `group relative ${selectedAsset.aspectClass} rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
									src: selectedAsset.src,
									alt: `All In One ${formatLabels[selectedAsset.id]}`,
									fallbackLabel: formatLabels[selectedAsset.id],
									className: "w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-7 h-7 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" })
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedAsset.dimensionsHint })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-6 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-bold text-slate-900 dark:text-white",
										children: t.promoCaptionTitle
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-900 rounded-lg",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleSelectCaptionLang("ha"),
											className: `px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${captionLang === "ha" ? "bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
											children: t.promoCaptionHausa
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleSelectCaptionLang("en"),
											className: `px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${captionLang === "en" ? "bg-white dark:bg-[#181F29] text-slate-900 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
											children: t.promoCaptionEnglish
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: activeCaption,
									onChange: (e) => setCustomCaption(e.target.value),
									rows: 7,
									"aria-label": t.promoCaptionTitle,
									className: "w-full rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-3.5 py-3 text-sm text-slate-800 dark:text-slate-200 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1877F2] resize-y"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => void handleDownloadAsset(),
											className: `px-4 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${downloaded ? "bg-emerald-600 text-white" : "bg-[#1877F2] hover:bg-[#166FE5] text-white"}`,
											children: [downloaded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: downloaded ? t.posterDownloadedMsg : t.downloadPosterBtn })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => void handleCopyCaption(),
											className: "px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer",
											children: [captionCopied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 text-emerald-600 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: captionCopied ? t.captionCopiedMsg : t.copyCaptionBtn })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => void handleShareCreative(),
											className: "px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#1877F2] text-slate-800 dark:text-slate-200 font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.sharePosterBtn })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: whatsappShareHref,
											target: "_blank",
											rel: "noopener noreferrer",
											className: "px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.shareWhatsAppBtn })]
										})
									]
								})
							]
						})]
					})
				]
			}),
			isAdmin && posterOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLightbox, {
				src: selectedAsset.src,
				alt: `All In One ${formatLabels[selectedAsset.id]}`,
				authorName: t.brandName,
				saveLabel: t.downloadPosterBtn,
				savingLabel: t.savingPhoto,
				savedLabel: t.posterDownloadedMsg,
				closeLabel: t.close,
				onClose: () => setPosterOpen(false)
			})
		]
	});
}
export { ToolsHubView };
