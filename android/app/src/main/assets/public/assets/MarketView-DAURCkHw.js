import { $ as SCHEMA_LIMITS, Bt as Camera, Ct as Plus, Et as MapPin, Gt as createLucideIcon, Kt as require_react, St as Search, T as deleteMarketListing, Tt as MessageCircle, Wt as ArrowLeft, X as updateMarketListingStatus, at as X, d as SafeImage, dt as Trash2, f as VerifiedBadge, h as TRANSLATIONS, i as compressImageFileToDataUrl, l as Avatar, m as require_jsx_runtime, ot as Wrench, p as useBackNavigation, pt as Store, qt as __toESM, r as formatRelativeTime, y as createMarketListing, zt as Check } from "./index-DN7yHfsI.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Phone = createLucideIcon("phone", [["path", {
	d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384",
	key: "9njp5v"
}]]);
// src/components/MarketView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var PRODUCT_CATEGORIES = [
	{
		id: "electronics",
		ha: "Waya & Na’urori",
		en: "Electronics & Phones"
	},
	{
		id: "books",
		ha: "Littattafai & Karatu",
		en: "Books & Study"
	},
	{
		id: "fashion",
		ha: "Tufafi & Ado",
		en: "Fashion"
	},
	{
		id: "home",
		ha: "Kayan Gida",
		en: "Home & Kitchen"
	},
	{
		id: "vehicles",
		ha: "Motoci & Babura",
		en: "Vehicles"
	},
	{
		id: "food",
		ha: "Abinci & Noma",
		en: "Food & Agro"
	},
	{
		id: "other",
		ha: "Sauran Kaya",
		en: "Other"
	}
];
var SERVICE_CATEGORIES = [
	{
		id: "phone-repair",
		ha: "Gyaran Waya",
		en: "Phone Repair"
	},
	{
		id: "tailoring",
		ha: "Ɗinki",
		en: "Tailoring"
	},
	{
		id: "graphics",
		ha: "Zane & Graphics",
		en: "Graphics & Print"
	},
	{
		id: "tutoring",
		ha: "Koyarwa",
		en: "Tutoring"
	},
	{
		id: "computer",
		ha: "Gyaran Kwamfuta",
		en: "Computer Repair"
	},
	{
		id: "electrical",
		ha: "Lantarki & Solar",
		en: "Electrical & Solar"
	},
	{
		id: "other",
		ha: "Sauran Sana’a",
		en: "Other Service"
	}
];
function MarketView({ mode, onSwitchMode, currentUser, profiles, listings, isAdmin, language, canGoBack, onBack, onStartMessage, onOpenProfile }) {
	const t = TRANSLATIONS[language];
	const { pushOverlay, dismissOverlay } = useBackNavigation();
	const photoInputRef = (0, import_react.useRef)(null);
	const activeKind = mode === "market" ? "product" : "service";
	const categories = mode === "market" ? PRODUCT_CATEGORIES : SERVICE_CATEGORIES;
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("all");
	const [createOpen, setCreateOpen] = (0, import_react.useState)(false);
	const [title, setTitle] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)(categories[0].id);
	const [priceLabel, setPriceLabel] = (0, import_react.useState)("");
	const [location, setLocation] = (0, import_react.useState)(currentUser.location || "");
	const [contactPhone, setContactPhone] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [imageUrl, setImageUrl] = (0, import_react.useState)("");
	const [processingImage, setProcessingImage] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [formError, setFormError] = (0, import_react.useState)("");
	const [confirmDeleteId, setConfirmDeleteId] = (0, import_react.useState)(null);
	const profileMap = (0, import_react.useMemo)(() => new Map(profiles.map((p) => [p.uid, p])), [profiles]);
	const categoryLabelMap = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const c of [...PRODUCT_CATEGORIES, ...SERVICE_CATEGORIES]) map.set(c.id, language === "ha" ? c.ha : c.en);
		return map;
	}, [language]);
	const filteredListings = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		return listings.filter((item) => {
			if (item.kind !== activeKind) return false;
			if (selectedCategory !== "all" && item.category !== selectedCategory) return false;
			if (!q) return true;
			return item.title.toLowerCase().includes(q) || item.location.toLowerCase().includes(q) || item.description.toLowerCase().includes(q) || item.sellerName.toLowerCase().includes(q);
		});
	}, [
		listings,
		activeKind,
		selectedCategory,
		searchQuery
	]);
	const openModal = () => {
		setCategory(categories[0].id);
		setLocation(currentUser.location || "");
		setFormError("");
		setCreateOpen(true);
		pushOverlay("create-market-listing", () => setCreateOpen(false));
	};
	const closeModal = () => {
		setCreateOpen(false);
		dismissOverlay("create-market-listing");
	};
	const handlePhotoUpload = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setFormError("");
		setProcessingImage(true);
		try {
			const compressed = await compressImageFileToDataUrl(file, {
				maxWidth: 800,
				maxHeight: 600,
				maxLength: SCHEMA_LIMITS.POST_IMAGE_MAX - 1e3
			});
			setImageUrl(compressed);
		} catch {
			setFormError(t.photoTooLargeError);
		} finally {
			setProcessingImage(false);
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (submitting || processingImage) return;
		setFormError("");
		setSubmitting(true);
		try {
			await createMarketListing(currentUser, {
				kind: activeKind,
				title,
				category,
				priceLabel,
				location,
				description,
				imageUrl,
				contactPhone
			});
			setTitle("");
			setPriceLabel("");
			setDescription("");
			setImageUrl("");
			setContactPhone("");
			closeModal();
		} catch (err) {
			setFormError(err instanceof Error && err.message ? err.message : "Unable to publish listing right now.");
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[1120px] mx-auto space-y-5",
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
							children: mode === "market" ? t.marketTitle : t.servicesTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base text-slate-600 dark:text-slate-400",
							children: mode === "market" ? t.marketSubtitle : t.servicesSubtitle
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: openModal,
						className: "px-4 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.addListing })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setSelectedCategory("all");
								onSwitchMode("market");
							},
							className: `px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${mode === "market" ? "bg-white dark:bg-[#181F29] text-[#1877F2] shadow-xs" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.navMarket })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setSelectedCategory("all");
								onSwitchMode("services");
							},
							className: `px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${mode === "services" ? "bg-white dark:bg-[#181F29] text-[#1877F2] shadow-xs" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.navServices })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 md:max-w-lg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: t.searchMarketPlaceholder,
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
			filteredListings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center mx-auto",
						children: mode === "market" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-6 h-6" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "w-6 h-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base font-semibold text-slate-900 dark:text-white",
						children: t.noListingsYet
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: openModal,
						className: "px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer",
						children: t.addListing
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
				children: filteredListings.map((item) => {
					const sellerProfile = profileMap.get(item.sellerId);
					const sellerVerified = Boolean(sellerProfile?.isVerified);
					const canManage = item.sellerId === currentUser.uid || isAdmin;
					const isSold = item.status === "sold";
					const categoryText = categoryLabelMap.get(item.category) || item.category;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative aspect-[4/3] bg-slate-100 dark:bg-slate-900 overflow-hidden border-b border-slate-100 dark:border-slate-800",
							children: [item.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
								src: item.imageUrl,
								alt: item.title,
								className: "w-full h-full object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 dark:text-slate-500",
								children: [item.kind === "product" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-8 h-8 opacity-60" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "w-8 h-8 opacity-60" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-medium",
									children: categoryText
								})]
							}), isSold && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 bg-slate-950/60 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-3 py-1 rounded-md bg-white text-slate-900 font-display font-bold text-xs uppercase tracking-wider",
									children: t.soldStatus
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 flex-1 flex flex-col gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display font-extrabold text-xl text-[#1877F2] tabular-nums",
											children: item.priceLabel
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-display font-bold text-lg text-slate-900 dark:text-white leading-snug line-clamp-2",
											children: item.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: categoryText }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.location })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: "·"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "tabular-nums",
													children: formatRelativeTime(item.createdAt, language)
												})
											]
										})
									]
								}),
								item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed",
									children: item.description
								}),
								item.contactPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-medium text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5 tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.contactPhone })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2 mt-auto border-t border-slate-100 dark:border-slate-800 space-y-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onOpenProfile(item.sellerId),
										className: "flex items-center gap-2 text-left cursor-pointer group w-full",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
												src: sellerProfile?.avatarUrl || item.sellerAvatar,
												name: item.sellerName,
												size: "xs"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:underline truncate",
												children: sellerProfile?.displayName || item.sellerName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
												verified: sellerVerified,
												label: t.verifiedAccount
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [item.sellerId !== currentUser.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onStartMessage(item.sellerId),
											className: "flex-1 py-2.5 px-3 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.kind === "product" ? t.contactSeller : t.contactProvider })]
										}), canManage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => updateMarketListingStatus(item.id, isSold ? "active" : "sold"),
											className: "flex-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap",
											children: isSold ? t.markActive : t.markSold
										}), confirmDeleteId === item.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: async () => {
												await deleteMarketListing(item.id);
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
										})] })]
									})]
								})
							]
						})]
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
							children: mode === "market" ? t.listingKindProduct : t.listingKindService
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
								maxLength: SCHEMA_LIMITS.LISTING_TITLE_MAX,
								required: true,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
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
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.listingPriceLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: priceLabel,
									onChange: (e) => setPriceLabel(e.target.value),
									maxLength: SCHEMA_LIMITS.LISTING_PRICE_MAX,
									placeholder: "₦15,000",
									required: true,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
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
									placeholder: "Kano, Kaduna, Abuja...",
									required: true,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.listingPhoneLabel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "tel",
									value: contactPhone,
									onChange: (e) => setContactPhone(e.target.value),
									maxLength: SCHEMA_LIMITS.PHONE_MAX,
									placeholder: "080...",
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.listingDescriptionLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: description,
								onChange: (e) => setDescription(e.target.value),
								maxLength: SCHEMA_LIMITS.LISTING_DESCRIPTION_MAX,
								rows: 3,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-semibold text-slate-600 dark:text-slate-300",
											children: t.photo
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											ref: photoInputRef,
											type: "file",
											accept: "image/*",
											onChange: handlePhotoUpload,
											className: "hidden"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: processingImage,
												onClick: () => photoInputRef.current?.click(),
												className: "px-3 py-1.5 rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: processingImage ? t.photoProcessing : t.uploadFromDevice })]
											}), imageUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setImageUrl(""),
												className: "text-xs font-medium text-red-600 hover:underline cursor-pointer",
												children: t.removeImage
											})]
										})
									]
								}), imageUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-44",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
										src: imageUrl,
										alt: "Preview",
										className: "w-full h-40 object-cover"
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: closeModal,
									className: "px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: t.cancel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: submitting || processingImage,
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
export { MarketView };
