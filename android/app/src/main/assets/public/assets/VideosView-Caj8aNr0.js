import { Ct as Plus, Kt as require_react, Lt as Clapperboard, Nt as Film, _t as Smartphone, h as TRANSLATIONS, lt as User, m as require_jsx_runtime, n as PostCard, qt as __toESM } from "./index-DN7yHfsI.js";
// src/components/VideosView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function VideosView({ currentUser, profiles, posts, isAdmin, language, onOpenProfile, onOpenVideoComposer }) {
	const t = TRANSLATIONS[language];
	const [filter, setFilter] = (0, import_react.useState)("all");
	const allVideoPosts = (0, import_react.useMemo)(() => posts.filter((p) => Boolean(p.videoUrl && p.videoUrl.trim())), [posts]);
	const filteredVideos = (0, import_react.useMemo)(() => {
		if (filter === "reels") return allVideoPosts.filter((p) => p.videoUrl?.startsWith("chunked://") || p.videoUrl?.startsWith("data:video/") || p.videoUrl?.includes("youtube.com/shorts/"));
		if (filter === "mine") return allVideoPosts.filter((p) => p.authorId === currentUser.uid);
		return allVideoPosts;
	}, [
		allVideoPosts,
		filter,
		currentUser.uid
	]);
	const filterButtons = [
		{
			id: "all",
			label: t.videosAllFilter,
			icon: Clapperboard,
			count: allVideoPosts.length
		},
		{
			id: "reels",
			label: t.videosReelsFilter,
			icon: Smartphone,
			count: allVideoPosts.filter((p) => p.videoUrl?.startsWith("chunked://") || p.videoUrl?.startsWith("data:video/") || p.videoUrl?.includes("youtube.com/shorts/")).length
		},
		{
			id: "mine",
			label: t.videosMineFilter,
			icon: User,
			count: allVideoPosts.filter((p) => p.authorId === currentUser.uid).length
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[740px] mx-auto space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 via-violet-500 to-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-xs",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clapperboard, { className: "w-6 h-6" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight truncate",
							children: t.videosTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-slate-600 dark:text-slate-400",
							children: t.videosSubtitle
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenVideoComposer,
					className: "min-h-[44px] px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.postVideoCta })]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-2",
				children: filterButtons.map((btn) => {
					const Icon = btn.icon;
					const active = filter === btn.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setFilter(btn.id),
						className: `min-h-[44px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${active ? "bg-[#1877F2] text-white" : "bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4 shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: btn.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums opacity-80",
								children: [
									"(",
									btn.count,
									")"
								]
							})
						]
					}, btn.id);
				})
			})]
		}), filteredVideos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display font-bold text-base text-slate-900 dark:text-white",
					children: t.noVideosYet
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto",
					children: t.noVideosHint
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenVideoComposer,
					className: "min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.postVideoCta })]
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: filteredVideos.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostCard, {
				post,
				currentUser,
				profiles,
				language,
				isAdmin,
				onOpenProfile
			}, post.id))
		})]
	});
}
export { VideosView };
