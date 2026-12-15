import { $ as SCHEMA_LIMITS, Ct as Plus, E as deleteOpportunity, Et as MapPin, Gt as createLucideIcon, Ht as Briefcase, Kt as require_react, Pt as ExternalLink, St as Search, Tt as MessageCircle, Vt as CalendarDays, Wt as ArrowLeft, Z as updateOpportunityStatus, at as X, b as createOpportunity, dt as Trash2, f as VerifiedBadge, h as TRANSLATIONS, l as Avatar, m as require_jsx_runtime, p as useBackNavigation, qt as __toESM, r as formatRelativeTime, zt as Check } from "./index-DN7yHfsI.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Building2 = createLucideIcon("building-2", [
	["path", {
		d: "M10 12h4",
		key: "a56b0p"
	}],
	["path", {
		d: "M10 8h4",
		key: "1sr2af"
	}],
	["path", {
		d: "M14 21v-3a2 2 0 0 0-4 0v3",
		key: "1rgiei"
	}],
	["path", {
		d: "M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2",
		key: "secmi2"
	}],
	["path", {
		d: "M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16",
		key: "16ra0t"
	}]
]);
// src/components/OpportunitiesView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var JOB_CATEGORIES = [
	{
		id: "government",
		ha: "Aikin Gwamnati",
		en: "Government Job"
	},
	{
		id: "private",
		ha: "Aikin Kamfani",
		en: "Private Sector"
	},
	{
		id: "scholarship",
		ha: "Guraben Karatu (Scholarship)",
		en: "Scholarship"
	},
	{
		id: "internship",
		ha: "Horon Aiki (Internship)",
		en: "Internship"
	},
	{
		id: "grant",
		ha: "Tallafi / Kwarewa",
		en: "Training & Grant"
	}
];
var EVENT_CATEGORIES = [
	{
		id: "university",
		ha: "Jami’a & Makaranta",
		en: "University & School"
	},
	{
		id: "seminar",
		ha: "Taron Karawa Juna Sani",
		en: "Seminar & Workshop"
	},
	{
		id: "community",
		ha: "Al’umma & Ƙungiya",
		en: "Community & NGO"
	},
	{
		id: "public-notice",
		ha: "Sanarwar Hukuma",
		en: "Public Notice"
	}
];
function getSafeExternalUrl(raw) {
	const trimmed = raw.trim();
	if (!trimmed) return null;
	if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) return trimmed;
	return null;
}
function OpportunitiesView({ mode, onSwitchMode, currentUser, profiles, items, isAdmin, language, canGoBack, onBack, onStartMessage, onOpenProfile }) {
	const t = TRANSLATIONS[language];
	const { pushOverlay, dismissOverlay } = useBackNavigation();
	const activeKind = mode === "jobs" ? "job" : "event";
	const categories = mode === "jobs" ? JOB_CATEGORIES : EVENT_CATEGORIES;
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("all");
	const [createOpen, setCreateOpen] = (0, import_react.useState)(false);
	const [title, setTitle] = (0, import_react.useState)("");
	const [organization, setOrganization] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)(categories[0].id);
	const [location, setLocation] = (0, import_react.useState)(currentUser.location || "");
	const [deadlineOrDate, setDeadlineOrDate] = (0, import_react.useState)("");
	const [externalUrl, setExternalUrl] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [formError, setFormError] = (0, import_react.useState)("");
	const [confirmDeleteId, setConfirmDeleteId] = (0, import_react.useState)(null);
	const profileMap = (0, import_react.useMemo)(() => new Map(profiles.map((p) => [p.uid, p])), [profiles]);
	const categoryLabelMap = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const c of [...JOB_CATEGORIES, ...EVENT_CATEGORIES]) map.set(c.id, language === "ha" ? c.ha : c.en);
		return map;
	}, [language]);
	const filteredItems = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		return items.filter((item) => {
			if (item.kind !== activeKind) return false;
			if (selectedCategory !== "all" && item.category !== selectedCategory) return false;
			if (!q) return true;
			return item.title.toLowerCase().includes(q) || item.organization.toLowerCase().includes(q) || item.location.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
		});
	}, [
		items,
		activeKind,
		selectedCategory,
		searchQuery
	]);
	const openModal = () => {
		setCategory(categories[0].id);
		setLocation(currentUser.location || "");
		setFormError("");
		setCreateOpen(true);
		pushOverlay("create-opportunity", () => setCreateOpen(false));
	};
	const closeModal = () => {
		setCreateOpen(false);
		dismissOverlay("create-opportunity");
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (submitting) return;
		const trimmedUrl = externalUrl.trim();
		if (trimmedUrl && !trimmedUrl.startsWith("https://") && !trimmedUrl.startsWith("http://")) {
			setFormError(language === "ha" ? "Link dole ya fara da https:// ko http://" : "Application link must start with https:// or http://");
			return;
		}
		setFormError("");
		setSubmitting(true);
		try {
			await createOpportunity(currentUser, {
				kind: activeKind,
				title,
				organization,
				category,
				location,
				deadlineOrDate,
				externalUrl: trimmedUrl,
				description
			});
			setTitle("");
			setOrganization("");
			setDeadlineOrDate("");
			setExternalUrl("");
			setDescription("");
			closeModal();
		} catch (err) {
			setFormError(err instanceof Error && err.message ? err.message : "Unable to post announcement right now.");
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[1040px] mx-auto space-y-5",
		children: [
			canGoBack && onBack && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onBack,
				className: "inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.backToList })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-2xl sm:text-[28px] font-extrabold text-slate-900 dark:text-white",
							children: mode === "jobs" ? t.jobsTitle : t.eventsTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base text-slate-600 dark:text-slate-400",
							children: mode === "jobs" ? t.jobsSubtitle : t.eventsSubtitle
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: openModal,
						className: "px-4 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.addOpportunity })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setSelectedCategory("all");
								onSwitchMode("jobs");
							},
							className: `px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${mode === "jobs" ? "bg-white dark:bg-[#181F29] text-[#1877F2] shadow-xs" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.navJobs })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setSelectedCategory("all");
								onSwitchMode("events");
							},
							className: `px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${mode === "events" ? "bg-white dark:bg-[#181F29] text-[#1877F2] shadow-xs" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.navEvents })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 md:max-w-lg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: t.searchOpportunitiesPlaceholder,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: selectedCategory,
							onChange: (e) => setSelectedCategory(e.target.value),
							className: "rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: t.allCategories
							}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.id,
								children: language === "ha" ? c.ha : c.en
							}, c.id))]
						})]
					})]
				})]
			}),
			filteredItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center mx-auto",
						children: mode === "jobs" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "w-6 h-6" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "w-6 h-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base font-semibold text-slate-900 dark:text-white",
						children: t.noOpportunitiesYet
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: openModal,
						className: "px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer",
						children: t.addOpportunity
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: filteredItems.map((item) => {
					const authorProfile = profileMap.get(item.authorId);
					const authorVerified = Boolean(authorProfile?.isVerified);
					const canManage = item.authorId === currentUser.uid || isAdmin;
					const isClosed = item.status === "closed";
					const categoryText = categoryLabelMap.get(item.category) || item.category;
					const safeLink = getSafeExternalUrl(item.externalUrl);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-[#1877F2]",
											children: categoryText
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `font-semibold ${isClosed ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`,
											children: isClosed ? t.closedStatus : t.openStatus
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display font-bold text-xl text-slate-900 dark:text-white leading-snug",
										children: item.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600 dark:text-slate-300",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 font-medium",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-4 h-4 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.organization })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												className: "text-slate-400",
												children: "·"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.location })]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums",
										children: [
											item.kind === "job" ? t.deadlineLabel : t.eventDateLabel,
											":",
											" ",
											item.deadlineOrDate
										]
									})
								]
							}),
							item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap line-clamp-4",
								children: item.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 mt-auto border-t border-slate-100 dark:border-slate-800 space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onOpenProfile(item.authorId),
										className: "flex items-center gap-2 text-left cursor-pointer group min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
												src: authorProfile?.avatarUrl || item.authorAvatar,
												name: item.authorName,
												size: "xs"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:underline truncate",
												children: authorProfile?.displayName || item.authorName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
												verified: authorVerified,
												label: t.verifiedAccount
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-slate-400 tabular-nums shrink-0",
										children: formatRelativeTime(item.createdAt, language)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										safeLink && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: safeLink,
											target: "_blank",
											rel: "noopener noreferrer",
											className: "flex-1 py-2.5 px-3 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.openLink })]
										}),
										item.authorId !== currentUser.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onStartMessage(item.authorId),
											className: `flex-1 py-2.5 px-3 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${safeLink ? "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200" : "bg-[#1877F2] hover:bg-[#166FE5] text-white"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.messagePoster })]
										}),
										canManage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => updateOpportunityStatus(item.id, isClosed ? "open" : "closed"),
											className: "py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap",
											children: isClosed ? t.markOpen : t.markClosed
										}), confirmDeleteId === item.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: async () => {
												await deleteOpportunity(item.id);
												setConfirmDeleteId(null);
											},
											className: "py-2 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.delete })]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setConfirmDeleteId(item.id),
											"aria-label": t.delete,
											className: "p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-300 hover:text-red-600 text-slate-500 cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
										})] })
									]
								})]
							})
						]
					}, item.id);
				})
			}),
			createOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4",
				onClick: closeModal,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-lg text-slate-900 dark:text-white",
							children: mode === "jobs" ? t.opportunityKindJob : t.opportunityKindEvent
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: closeModal,
							className: "w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSubmit,
						className: "p-5 space-y-4",
						children: [
							formError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2",
								children: formError
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.listingTitleLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: title,
								onChange: (e) => setTitle(e.target.value),
								minLength: 2,
								maxLength: SCHEMA_LIMITS.OPPORTUNITY_TITLE_MAX,
								required: true,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.organizationLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: organization,
									onChange: (e) => setOrganization(e.target.value),
									maxLength: SCHEMA_LIMITS.OPPORTUNITY_ORG_MAX,
									required: true,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.listingCategoryLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: category,
									onChange: (e) => setCategory(e.target.value),
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]",
									children: categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c.id,
										children: language === "ha" ? c.ha : c.en
									}, c.id))
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.listingCityLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: location,
									onChange: (e) => setLocation(e.target.value),
									minLength: 2,
									maxLength: SCHEMA_LIMITS.LOCATION_MAX,
									placeholder: "Kano, Abuja, Online...",
									required: true,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: mode === "jobs" ? t.deadlineLabel : t.eventDateLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: deadlineOrDate,
									onChange: (e) => setDeadlineOrDate(e.target.value),
									maxLength: SCHEMA_LIMITS.OPPORTUNITY_DATE_MAX,
									placeholder: "25 Dec 2026",
									required: true,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.externalLinkLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "url",
								value: externalUrl,
								onChange: (e) => setExternalUrl(e.target.value),
								maxLength: SCHEMA_LIMITS.URL_MAX,
								placeholder: "https://...",
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.listingDescriptionLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: description,
								onChange: (e) => setDescription(e.target.value),
								maxLength: SCHEMA_LIMITS.OPPORTUNITY_DESC_MAX,
								rows: 4,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: closeModal,
									className: "px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: t.cancel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: submitting,
									className: "px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer",
									children: submitting ? t.posting : t.postButton
								})]
							})
						]
					})]
				})
			})
		]
	});
}
export { OpportunitiesView };
