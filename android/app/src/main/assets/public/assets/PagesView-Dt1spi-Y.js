import { Ct as Plus, G as subscribePageFollowers, J as toggleFollowPage, Kt as require_react, Mt as Flag, S as createPost, Wt as ArrowLeft, at as X, ct as Users, d as SafeImage, h as TRANSLATIONS, l as Avatar, m as require_jsx_runtime, n as PostCard, nt as GALLERY_PRESETS, p as useBackNavigation, qt as __toESM, rt as GENERATED_ASSETS, t as PostComposer, w as createSocialPage, zt as Check } from "./index-DN7yHfsI.js";
// src/components/PagesView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function PagesView({ currentUser, profiles = [], pages, posts, selectedPageId, onSelectPageId, isAdmin = false, language, onOpenProfile }) {
	const t = TRANSLATIONS[language];
	const { pushOverlay, dismissOverlay } = useBackNavigation();
	const [followerIds, setFollowerIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [createOpen, setCreateOpen] = (0, import_react.useState)(false);
	const openCreateModal = () => {
		setCreateOpen(true);
		pushOverlay("create-page", () => setCreateOpen(false));
	};
	const closeCreateModal = () => {
		setCreateOpen(false);
		dismissOverlay("create-page");
	};
	const [name, setName] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [coverUrl, setCoverUrl] = (0, import_react.useState)(GENERATED_ASSETS.citySunset);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const selectedPage = pages.find((p) => p.id === selectedPageId) || null;
	(0, import_react.useEffect)(() => {
		if (!selectedPageId) {
			setFollowerIds(/* @__PURE__ */ new Set());
			return;
		}
		const unsub = subscribePageFollowers(selectedPageId, setFollowerIds);
		return () => unsub();
	}, [selectedPageId]);
	const handleCreatePage = async (e) => {
		e.preventDefault();
		if (!name.trim() || !category.trim() || submitting) return;
		setSubmitting(true);
		try {
			const id = await createSocialPage(currentUser, {
				name,
				category,
				description,
				coverUrl
			});
			setName("");
			setCategory("");
			setDescription("");
			setCreateOpen(false);
			onSelectPageId(id);
		} finally {
			setSubmitting(false);
		}
	};
	if (selectedPage) {
		const isOwner = selectedPage.ownerId === currentUser.uid;
		const isFollowing = followerIds.has(currentUser.uid);
		const pagePosts = posts.filter((p) => p.contextType === "page" && p.contextId === selectedPage.id);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-[960px] mx-auto space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onSelectPageId(null),
					className: "inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.backToList })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-44 sm:h-60 bg-slate-200 dark:bg-slate-800",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
								src: selectedPage.coverUrl || GENERATED_ASSETS.citySunset,
								alt: selectedPage.name,
								className: "w-full h-full object-cover"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-1 rounded-full bg-white dark:bg-[#181F29]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
										src: selectedPage.avatarUrl,
										name: selectedPage.name,
										size: "xl"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1 pb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
										children: selectedPage.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedPage.category }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [
													selectedPage.followersCount,
													" ",
													t.followersLabel
												]
											})
										]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => toggleFollowPage(selectedPage, currentUser),
								className: `px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap ${isFollowing ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200" : "bg-[#1877F2] hover:bg-[#166FE5] text-white"}`,
								children: [isFollowing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isFollowing ? t.followingPage : t.followPage })]
							})]
						}),
						selectedPage.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "px-6 pb-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed",
							children: selectedPage.description
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-[680px] mx-auto space-y-4",
					children: [isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostComposer, {
						profile: currentUser,
						language,
						onSubmitPost: (payload) => createPost(currentUser, {
							...payload,
							visibility: "public",
							contextType: "page",
							contextId: selectedPage.id,
							contextName: selectedPage.name
						})
					}), pagePosts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400",
						children: t.noPostsYet
					}) : pagePosts.map((post) => {
						const authorVerified = post.authorId === currentUser.uid ? currentUser.isVerified : profiles.find((p) => p.uid === post.authorId)?.isVerified;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostCard, {
							post,
							profiles,
							authorVerified,
							isAdmin,
							currentUser,
							language,
							onOpenProfile
						}, post.id);
					})]
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[1080px] mx-auto space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
					children: t.pagesTitle
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: openCreateModal,
					className: "px-4 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.createPage })]
				})]
			}),
			pages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center mx-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-5 h-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base font-semibold text-slate-900 dark:text-white",
						children: t.noPagesYet
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: openCreateModal,
						className: "px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer",
						children: t.createPage
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
				children: pages.map((page) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onSelectPageId(page.id),
						className: "text-left cursor-pointer group",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-32 bg-slate-200 dark:bg-slate-800 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
								src: page.coverUrl || GENERATED_ASSETS.citySunset,
								alt: page.name,
								className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
									src: page.avatarUrl,
									name: page.name,
									size: "md"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display font-bold text-lg text-slate-900 dark:text-white truncate",
										children: page.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-slate-500 dark:text-slate-400 truncate",
										children: [
											page.category,
											" · ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tabular-nums",
												children: page.followersCount
											}),
											" ",
											t.followersLabel
										]
									})]
								})]
							}), page.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-600 dark:text-slate-300 line-clamp-2 pt-1",
								children: page.description
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-4 pb-4 mt-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSelectPageId(page.id),
							className: "w-full py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: page.name })]
						})
					})]
				}, page.id))
			}),
			createOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4",
				onClick: closeCreateModal,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-lg text-slate-900 dark:text-white",
							children: t.createPage
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: closeCreateModal,
							className: "w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleCreatePage,
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.pageName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: name,
								onChange: (e) => setName(e.target.value),
								minLength: 2,
								maxLength: 80,
								required: true,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.categoryLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: category,
								onChange: (e) => setCategory(e.target.value),
								minLength: 2,
								maxLength: 60,
								required: true,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.descriptionLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: description,
								onChange: (e) => setDescription(e.target.value),
								maxLength: 500,
								rows: 3,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5",
								children: t.coverPhoto
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-2 overflow-x-auto pb-1",
								children: GALLERY_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setCoverUrl(preset.url),
									className: `w-16 h-10 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${coverUrl === preset.url ? "border-[#1877F2]" : "border-transparent"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
										src: preset.url,
										alt: preset.label,
										className: "w-full h-full object-cover"
									})
								}, preset.id))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: closeCreateModal,
									className: "px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: t.cancel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: submitting || name.trim().length < 2 || category.trim().length < 2,
									className: "px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer",
									children: t.createPage
								})]
							})
						]
					})]
				})
			})
		]
	});
}
export { PagesView };
