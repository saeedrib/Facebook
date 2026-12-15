import { C as createSocialGroup, Ct as Plus, Dt as Lock, H as subscribeGroupMembers, Kt as require_react, S as createPost, Wt as ArrowLeft, Y as toggleJoinGroup, at as X, ct as Users, d as SafeImage, h as TRANSLATIONS, jt as Globe, m as require_jsx_runtime, n as PostCard, nt as GALLERY_PRESETS, p as useBackNavigation, qt as __toESM, rt as GENERATED_ASSETS, t as PostComposer, zt as Check } from "./index-DbMbTO_U.js";
// src/components/GroupsView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function GroupsView({ currentUser, profiles = [], groups, posts, selectedGroupId, onSelectGroupId, isAdmin = false, language, onOpenProfile }) {
	const t = TRANSLATIONS[language];
	const { pushOverlay, dismissOverlay } = useBackNavigation();
	const [memberIds, setMemberIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [createOpen, setCreateOpen] = (0, import_react.useState)(false);
	const openCreateModal = () => {
		setCreateOpen(true);
		pushOverlay("create-group", () => setCreateOpen(false));
	};
	const closeCreateModal = () => {
		setCreateOpen(false);
		dismissOverlay("create-group");
	};
	const [name, setName] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [privacy, setPrivacy] = (0, import_react.useState)("public");
	const [coverUrl, setCoverUrl] = (0, import_react.useState)(GENERATED_ASSETS.communityCover);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const selectedGroup = groups.find((g) => g.id === selectedGroupId) || null;
	(0, import_react.useEffect)(() => {
		if (!selectedGroupId) {
			setMemberIds(/* @__PURE__ */ new Set());
			return;
		}
		const unsub = subscribeGroupMembers(selectedGroupId, setMemberIds);
		return () => unsub();
	}, [selectedGroupId]);
	const handleCreateGroup = async (e) => {
		e.preventDefault();
		if (!name.trim() || !category.trim() || submitting) return;
		setSubmitting(true);
		try {
			const id = await createSocialGroup(currentUser, {
				name,
				category,
				description,
				privacy,
				coverUrl
			});
			setName("");
			setCategory("");
			setDescription("");
			setCreateOpen(false);
			onSelectGroupId(id);
		} finally {
			setSubmitting(false);
		}
	};
	if (selectedGroup) {
		const isOwner = selectedGroup.ownerId === currentUser.uid;
		const isMember = memberIds.has(currentUser.uid) || isOwner;
		const groupPosts = posts.filter((p) => p.contextType === "group" && p.contextId === selectedGroup.id);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-[960px] mx-auto space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onSelectGroupId(null),
					className: "inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.backToList })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-44 sm:h-60 bg-slate-200 dark:bg-slate-800",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
							src: selectedGroup.coverUrl || GENERATED_ASSETS.communityCover,
							alt: selectedGroup.name,
							className: "w-full h-full object-cover"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "font-display text-2xl font-bold text-slate-900 dark:text-white",
									children: selectedGroup.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [selectedGroup.privacy === "public" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedGroup.privacy === "public" ? t.publicLabel : t.privateLabel })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedGroup.category }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums",
											children: [
												selectedGroup.membersCount,
												" ",
												t.membersLabel
											]
										})
									]
								}),
								selectedGroup.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-700 dark:text-slate-300 pt-2 leading-relaxed",
									children: selectedGroup.description
								})
							]
						}), !isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => toggleJoinGroup(selectedGroup, currentUser),
							className: `px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${isMember ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200" : "bg-[#1877F2] hover:bg-[#166FE5] text-white"}`,
							children: [isMember ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isMember ? t.leaveGroup : t.joinGroup })]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-[680px] mx-auto space-y-4",
					children: [isMember && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostComposer, {
						profile: currentUser,
						language,
						onSubmitPost: (payload) => createPost(currentUser, {
							...payload,
							visibility: "public",
							contextType: "group",
							contextId: selectedGroup.id,
							contextName: selectedGroup.name
						})
					}), groupPosts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400",
						children: t.noPostsYet
					}) : groupPosts.map((post) => {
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
					children: t.groupsTitle
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: openCreateModal,
					className: "px-4 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.createGroup })]
				})]
			}),
			groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center mx-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-5 h-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base font-semibold text-slate-900 dark:text-white",
						children: t.noGroupsYet
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: openCreateModal,
						className: "px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer",
						children: t.createGroup
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
				children: groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onSelectGroupId(group.id),
						className: "text-left cursor-pointer group",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-32 bg-slate-200 dark:bg-slate-800 overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
								src: group.coverUrl || GENERATED_ASSETS.communityCover,
								alt: group.name,
								className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display font-bold text-lg text-slate-900 dark:text-white truncate",
									children: group.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-slate-500 dark:text-slate-400 truncate",
									children: [
										group.category,
										" · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tabular-nums",
											children: group.membersCount
										}),
										" ",
										t.membersLabel
									]
								}),
								group.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-600 dark:text-slate-300 line-clamp-2 pt-1",
									children: group.description
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-4 pb-4 mt-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSelectGroupId(group.id),
							className: "w-full py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: group.name })]
						})
					})]
				}, group.id))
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
							children: t.createGroup
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: closeCreateModal,
							className: "w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleCreateGroup,
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.groupName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: name,
								onChange: (e) => setName(e.target.value),
								minLength: 2,
								maxLength: 80,
								required: true,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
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
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.privacyLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: privacy,
									onChange: (e) => setPrivacy(e.target.value),
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "public",
										children: t.publicLabel
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "private",
										children: t.privateLabel
									})]
								})] })]
							}),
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
									children: t.createGroup
								})]
							})
						]
					})]
				})
			})
		]
	});
}
export { GroupsView };
