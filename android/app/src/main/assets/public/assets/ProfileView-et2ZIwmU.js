import { $ as SCHEMA_LIMITS, Bt as Camera, Et as MapPin, Gt as createLucideIcon, Ht as Briefcase, Kt as require_react, Tt as MessageCircle, Wt as ArrowLeft, _ as changeUserPassword, at as X, d as SafeImage, dt as Trash2, f as VerifiedBadge, h as TRANSLATIONS, i as compressImageFileToDataUrl, l as Avatar, m as require_jsx_runtime, n as PostCard, nt as GALLERY_PRESETS, p as useBackNavigation, qt as __toESM, rt as GENERATED_ASSETS, tt as BACKGROUND_COLOR_PRESETS, u as ImageLightbox, ut as UserPlus, wt as PenLine } from "./index-DbMbTO_U.js";
import { t as UserCheck } from "./user-check-B3iW_DJy.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var KeyRound = createLucideIcon("key-round", [["path", {
	d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
	key: "1s6t7t"
}], ["circle", {
	cx: "16.5",
	cy: "7.5",
	r: ".5",
	fill: "currentColor",
	key: "w0ekpg"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Upload = createLucideIcon("upload", [
	["path", {
		d: "M12 3v12",
		key: "1x0j5s"
	}],
	["path", {
		d: "m17 8-5-5-5 5",
		key: "7q97r8"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}]
]);
// src/components/ProfileView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function ProfileView({ viewedProfile, currentUser, posts, profiles, friendships, language, canChangePassword, isAdmin = false, canGoBack, onBack, onUpdateProfile, onToggleVerify, onSendFriendRequest, onAcceptFriendRequest, onStartMessage, onOpenProfile }) {
	const t = TRANSLATIONS[language];
	const { pushOverlay, dismissOverlay } = useBackNavigation();
	const [subTab, setSubTab] = (0, import_react.useState)("posts");
	const [editOpen, setEditOpen] = (0, import_react.useState)(false);
	const [passwordOpen, setPasswordOpen] = (0, import_react.useState)(false);
	const [lightboxPhoto, setLightboxPhoto] = (0, import_react.useState)(null);
	const [firstName, setFirstName] = (0, import_react.useState)(viewedProfile.firstName);
	const [lastName, setLastName] = (0, import_react.useState)(viewedProfile.lastName);
	const [handle, setHandle] = (0, import_react.useState)(viewedProfile.handle);
	const [bio, setBio] = (0, import_react.useState)(viewedProfile.bio);
	const [location, setLocation] = (0, import_react.useState)(viewedProfile.location);
	const [workplace, setWorkplace] = (0, import_react.useState)(viewedProfile.workplace);
	const [gender, setGender] = (0, import_react.useState)(viewedProfile.gender || "unspecified");
	const [bgColor, setBgColor] = (0, import_react.useState)(viewedProfile.bgColor || "#F0F2F5");
	const [avatarUrl, setAvatarUrl] = (0, import_react.useState)(viewedProfile.avatarUrl);
	const [coverUrl, setCoverUrl] = (0, import_react.useState)(viewedProfile.coverUrl);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [saveError, setSaveError] = (0, import_react.useState)(null);
	const [verifyBusy, setVerifyBusy] = (0, import_react.useState)(false);
	const [uploadingPhoto, setUploadingPhoto] = (0, import_react.useState)(false);
	const [photoError, setPhotoError] = (0, import_react.useState)(null);
	const quickAvatarInputRef = (0, import_react.useRef)(null);
	const quickCoverInputRef = (0, import_react.useRef)(null);
	const modalAvatarInputRef = (0, import_react.useRef)(null);
	const modalCoverInputRef = (0, import_react.useRef)(null);
	const firstNameInputRef = (0, import_react.useRef)(null);
	const [currPass, setCurrPass] = (0, import_react.useState)("");
	const [newPass, setNewPass] = (0, import_react.useState)("");
	const [confirmPass, setConfirmPass] = (0, import_react.useState)("");
	const [passMsg, setPassMsg] = (0, import_react.useState)(null);
	const [updatingPass, setUpdatingPass] = (0, import_react.useState)(false);
	const isOwnProfile = viewedProfile.uid === currentUser.uid;
	const userPosts = posts.filter((p) => p.authorId === viewedProfile.uid);
	const userPhotos = userPosts.filter((p) => Boolean(p.imageUrl) && !p.videoUrl);
	const profileMap = new Map(profiles.map((p) => [p.uid, p]));
	const acceptedFriends = friendships.filter((f) => f.status === "accepted" && f.participants.includes(viewedProfile.uid)).map((f) => {
		const otherUid = f.participants.find((id) => id !== viewedProfile.uid) || "";
		return profileMap.get(otherUid);
	}).filter((p) => Boolean(p));
	const existingFriendship = !isOwnProfile ? friendships.find((f) => f.participants.includes(viewedProfile.uid)) : void 0;
	const openEditor = (focusName = false) => {
		setFirstName(viewedProfile.firstName);
		setLastName(viewedProfile.lastName);
		setHandle(viewedProfile.handle);
		setBio(viewedProfile.bio);
		setLocation(viewedProfile.location);
		setWorkplace(viewedProfile.workplace);
		setGender(viewedProfile.gender || "unspecified");
		setBgColor(viewedProfile.bgColor || "#F0F2F5");
		setAvatarUrl(viewedProfile.avatarUrl);
		setCoverUrl(viewedProfile.coverUrl);
		setPhotoError(null);
		setSaveError(null);
		setEditOpen(true);
		pushOverlay("edit-profile", () => setEditOpen(false));
		if (focusName) setTimeout(() => firstNameInputRef.current?.focus(), 80);
	};
	const closeEditor = () => {
		setEditOpen(false);
		dismissOverlay("edit-profile");
	};
	const openPasswordModal = () => {
		setPassMsg(null);
		setPasswordOpen(true);
		pushOverlay("change-password", () => setPasswordOpen(false));
	};
	const closePasswordModal = () => {
		setPasswordOpen(false);
		dismissOverlay("change-password");
	};
	const openPhotoLightbox = (src, alt) => {
		setLightboxPhoto({
			src,
			alt
		});
		pushOverlay("profile-photo-lightbox", () => setLightboxPhoto(null));
	};
	const closePhotoLightbox = () => {
		setLightboxPhoto(null);
		dismissOverlay("profile-photo-lightbox");
	};
	const handleQuickAvatarChange = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file || uploadingPhoto) return;
		setUploadingPhoto(true);
		setPhotoError(null);
		try {
			const compressed = await compressImageFileToDataUrl(file, {
				maxWidth: 220,
				maxHeight: 220,
				maxLength: SCHEMA_LIMITS.AVATAR_URL_MAX - 500,
				cropSquare: true
			});
			await onUpdateProfile({
				firstName: viewedProfile.firstName,
				lastName: viewedProfile.lastName,
				displayName: viewedProfile.displayName,
				handle: viewedProfile.handle,
				bio: viewedProfile.bio,
				location: viewedProfile.location,
				workplace: viewedProfile.workplace,
				gender: viewedProfile.gender,
				bgColor: viewedProfile.bgColor,
				avatarUrl: compressed,
				coverUrl: viewedProfile.coverUrl
			});
		} catch {
			setPhotoError(t.photoTooLargeError);
		} finally {
			setUploadingPhoto(false);
		}
	};
	const handleQuickCoverChange = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file || uploadingPhoto) return;
		setUploadingPhoto(true);
		setPhotoError(null);
		try {
			const compressed = await compressImageFileToDataUrl(file, {
				maxWidth: 720,
				maxHeight: 320,
				maxLength: SCHEMA_LIMITS.COVER_URL_MAX - 1e3
			});
			await onUpdateProfile({
				firstName: viewedProfile.firstName,
				lastName: viewedProfile.lastName,
				displayName: viewedProfile.displayName,
				handle: viewedProfile.handle,
				bio: viewedProfile.bio,
				location: viewedProfile.location,
				workplace: viewedProfile.workplace,
				gender: viewedProfile.gender,
				bgColor: viewedProfile.bgColor,
				avatarUrl: viewedProfile.avatarUrl,
				coverUrl: compressed
			});
		} catch {
			setPhotoError(t.photoTooLargeError);
		} finally {
			setUploadingPhoto(false);
		}
	};
	const handleModalAvatarChange = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setUploadingPhoto(true);
		setPhotoError(null);
		try {
			const compressed = await compressImageFileToDataUrl(file, {
				maxWidth: 220,
				maxHeight: 220,
				maxLength: SCHEMA_LIMITS.AVATAR_URL_MAX - 500,
				cropSquare: true
			});
			setAvatarUrl(compressed);
		} catch {
			setPhotoError(t.photoTooLargeError);
		} finally {
			setUploadingPhoto(false);
		}
	};
	const handleModalCoverChange = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setUploadingPhoto(true);
		setPhotoError(null);
		try {
			const compressed = await compressImageFileToDataUrl(file, {
				maxWidth: 720,
				maxHeight: 320,
				maxLength: SCHEMA_LIMITS.COVER_URL_MAX - 1e3
			});
			setCoverUrl(compressed);
		} catch {
			setPhotoError(t.photoTooLargeError);
		} finally {
			setUploadingPhoto(false);
		}
	};
	const handleSave = async (e) => {
		e.preventDefault();
		if (!firstName.trim() || !lastName.trim() || saving) return;
		setSaving(true);
		setSaveError(null);
		try {
			await onUpdateProfile({
				firstName,
				lastName,
				displayName: `${firstName.trim()} ${lastName.trim()}`,
				handle,
				bio,
				location,
				workplace,
				gender,
				bgColor,
				avatarUrl,
				coverUrl
			});
			closeEditor();
		} catch (err) {
			setSaveError(err instanceof Error && err.message ? err.message : t.photoTooLargeError);
		} finally {
			setSaving(false);
		}
	};
	const handlePasswordSubmit = async (e) => {
		e.preventDefault();
		setPassMsg(null);
		if (newPass.length < 6) {
			setPassMsg({
				type: "err",
				text: t.passLengthErr
			});
			return;
		}
		if (newPass !== confirmPass) {
			setPassMsg({
				type: "err",
				text: t.passMismatchErr
			});
			return;
		}
		setUpdatingPass(true);
		try {
			await changeUserPassword(currPass, newPass);
			setCurrPass("");
			setNewPass("");
			setConfirmPass("");
			setPassMsg({
				type: "ok",
				text: t.passUpdatedOk
			});
		} catch (err) {
			setPassMsg({
				type: "err",
				text: err instanceof Error ? err.message : "Could not update password. Check your current password."
			});
		} finally {
			setUpdatingPass(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-[1020px] mx-auto space-y-6",
		children: [
			canGoBack && onBack && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onBack,
				className: "inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.backToList })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative h-48 sm:h-64 bg-slate-200 dark:bg-slate-800 overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
						src: viewedProfile.coverUrl || GENERATED_ASSETS.communityCover,
						alt: `${viewedProfile.displayName} cover`,
						className: "w-full h-full object-cover"
					}), (isOwnProfile || isAdmin) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: quickCoverInputRef,
						type: "file",
						accept: "image/*",
						onChange: handleQuickCoverChange,
						className: "hidden"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => quickCoverInputRef.current?.click(),
						disabled: uploadingPhoto,
						className: "absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/65 hover:bg-black/80 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-xs shadow-sm cursor-pointer disabled:opacity-60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: uploadingPhoto ? t.photoProcessing : t.coverPhoto })]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-6 pb-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row sm:items-end gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative p-1 rounded-full bg-white dark:bg-[#181F29] w-fit z-10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
										src: viewedProfile.avatarUrl,
										name: viewedProfile.displayName,
										size: "xl"
									}), (isOwnProfile || isAdmin) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: quickAvatarInputRef,
										type: "file",
										accept: "image/*",
										onChange: handleQuickAvatarChange,
										className: "hidden"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => quickAvatarInputRef.current?.click(),
										disabled: uploadingPhoto,
										title: t.uploadFromDevice,
										"aria-label": t.uploadFromDevice,
										className: "absolute bottom-1.5 right-1.5 w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border-2 border-white dark:border-[#181F29] text-slate-800 dark:text-white flex items-center justify-center shadow-sm cursor-pointer disabled:opacity-60",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4" })
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pb-1 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
										className: "font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: viewedProfile.displayName }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
												verified: viewedProfile.isVerified,
												size: "md",
												label: t.verifiedAccount
											}),
											(isOwnProfile || isAdmin) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => openEditor(true),
												title: t.editProfile,
												"aria-label": t.editProfile,
												className: "w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 inline-flex items-center justify-center cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" })
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["@", viewedProfile.handle] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [
													userPosts.length,
													" ",
													t.postsTab.toLowerCase()
												]
											}),
											isOwnProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: "·"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [
													acceptedFriends.length,
													" ",
													t.friendsTab.toLowerCase()
												]
											})] })
										]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 shrink-0",
								children: [
									(isOwnProfile || isAdmin) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => openEditor(false),
										className: "px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.editProfile })]
									}),
									isOwnProfile ? canChangePassword && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: openPasswordModal,
										className: "px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.changePasswordTitle })]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										!existingFriendship && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onSendFriendRequest(viewedProfile.uid),
											className: "px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.addFriend })]
										}),
										existingFriendship?.status === "pending" && existingFriendship.recipientId === currentUser.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onAcceptFriendRequest(existingFriendship),
											className: "px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold cursor-pointer whitespace-nowrap",
											children: t.accept
										}),
										existingFriendship?.status === "pending" && existingFriendship.requesterId === currentUser.uid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-semibold flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.requestSent })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onStartMessage(viewedProfile.uid),
											className: "px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.message })]
										})
									] }),
									isAdmin && onToggleVerify && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: verifyBusy,
										onClick: async () => {
											setVerifyBusy(true);
											try {
												await onToggleVerify(viewedProfile.uid, !viewedProfile.isVerified);
											} finally {
												setVerifyBusy(false);
											}
										},
										className: `px-3.5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap border transition-colors disabled:opacity-60 ${viewedProfile.isVerified ? "border-[#0866FF]/40 bg-[#0866FF]/10 text-[#0866FF] hover:bg-[#0866FF]/15" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
											verified: true,
											size: "sm",
											label: t.verifiedAccount
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: viewedProfile.isVerified ? t.unverifyMember : t.verifyMember })]
									})
								]
							})]
						}),
						photoError && !editOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-xs font-medium text-red-600 dark:text-red-400",
							children: photoError
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-6",
							children: [
								"posts",
								"photos",
								"friends"
							].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSubTab(tab),
								className: `py-2 text-base font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${subTab === tab ? "border-[#1877F2] text-[#1877F2]" : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"}`,
								children: tab === "posts" ? t.postsTab : tab === "photos" ? t.photosTab : t.friendsTab
							}, tab))
						})
					]
				})]
			}),
			subTab === "posts" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "lg:col-span-5 bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display font-bold text-xl text-slate-900 dark:text-white",
							children: t.aboutTitle
						}),
						viewedProfile.bio && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base text-slate-700 dark:text-slate-300 leading-relaxed",
							children: viewedProfile.bio
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5 text-base text-slate-600 dark:text-slate-300",
							children: [viewedProfile.workplace && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "w-4 h-4 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: viewedProfile.workplace })]
							}), viewedProfile.location && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: viewedProfile.location })]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-7 space-y-4",
					children: userPosts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400",
						children: t.noPostsYet
					}) : userPosts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostCard, {
						post: p,
						profiles,
						authorVerified: viewedProfile.isVerified,
						isAdmin,
						currentUser,
						language,
						onOpenProfile
					}, p.id))
				})]
			}),
			subTab === "photos" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-5",
				children: userPhotos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400 text-center py-8",
					children: t.noPostsYet
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
					children: userPhotos.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => openPhotoLightbox(p.imageUrl, p.content.slice(0, 60) || viewedProfile.displayName),
						className: "aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-zoom-in group",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
							src: p.imageUrl,
							alt: p.content.slice(0, 40),
							className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
						})
					}, p.id))
				})
			}),
			subTab === "friends" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-xl p-5",
				children: acceptedFriends.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500 dark:text-slate-400 text-center py-8",
					children: language === "ha" ? "Babu abokai tukuna." : "No friends listed yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4",
					children: acceptedFriends.map((friend) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onOpenProfile(friend.uid),
						className: "p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#1877F2] flex items-center gap-3 text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
							src: friend.avatarUrl,
							name: friend.displayName,
							size: "md"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-semibold text-base text-slate-900 dark:text-white flex items-center gap-1 truncate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: friend.displayName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {
									verified: friend.isVerified,
									label: t.verifiedAccount
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-500 dark:text-slate-400 truncate",
								children: friend.location || `@${friend.handle}`
							})]
						})]
					}, friend.uid))
				})
			}),
			editOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4",
				onClick: closeEditor,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-lg text-slate-900 dark:text-white",
							children: t.editProfile
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: closeEditor,
							className: "w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSave,
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.firstName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: firstNameInputRef,
									type: "text",
									value: firstName,
									onChange: (e) => setFirstName(e.target.value),
									maxLength: 40,
									required: true,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.lastName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: lastName,
									onChange: (e) => setLastName(e.target.value),
									maxLength: 40,
									required: true,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.handle
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: handle,
									onChange: (e) => setHandle(e.target.value),
									maxLength: 40,
									required: true,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.gender
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: gender,
									onChange: (e) => setGender(e.target.value),
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "male",
											children: t.genderMale
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "female",
											children: t.genderFemale
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "other",
											children: t.genderOther
										})
									]
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.bio
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: bio,
								onChange: (e) => setBio(e.target.value),
								maxLength: 280,
								rows: 2,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.workplace
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: workplace,
									onChange: (e) => setWorkplace(e.target.value),
									maxLength: 80,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
									children: t.city
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: location,
									onChange: (e) => setLocation(e.target.value),
									maxLength: 80,
									className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2",
								children: t.backgroundColorLabel
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2.5",
								children: [BACKGROUND_COLOR_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setBgColor(preset.hex),
									title: preset.label,
									"aria-label": preset.label,
									className: `w-8 h-8 rounded-full border cursor-pointer transition-transform ${bgColor.toLowerCase() === preset.hex.toLowerCase() ? "ring-2 ring-offset-2 ring-[#1877F2] scale-105" : "border-slate-300 dark:border-slate-700"}`,
									style: { backgroundColor: preset.hex }
								}, preset.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "color",
										value: bgColor,
										onChange: (e) => setBgColor(e.target.value),
										className: "w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tabular-nums uppercase",
										children: bgColor
									})]
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs font-semibold text-slate-600 dark:text-slate-300",
												children: t.coverPhoto
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												ref: modalCoverInputRef,
												type: "file",
												accept: "image/*",
												onChange: handleModalCoverChange,
												className: "hidden"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => modalCoverInputRef.current?.click(),
												disabled: uploadingPhoto,
												className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#1877F2] hover:underline cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: uploadingPhoto ? t.photoProcessing : t.uploadFromDevice })]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafeImage, {
											src: coverUrl || GENERATED_ASSETS.communityCover,
											alt: t.coverPhoto,
											className: "w-full h-full object-cover"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold text-slate-600 dark:text-slate-300",
										children: t.avatarPhoto
									}),
									photoError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-red-600 dark:text-red-400",
										children: photoError
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
											src: avatarUrl,
											name: `${firstName} ${lastName}`.trim() || currentUser.displayName,
											size: "lg"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													ref: modalAvatarInputRef,
													type: "file",
													accept: "image/*",
													onChange: handleModalAvatarChange,
													className: "hidden"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => modalAvatarInputRef.current?.click(),
													disabled: uploadingPhoto,
													className: "px-3.5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: uploadingPhoto ? t.photoProcessing : avatarUrl ? t.changePhoto : t.uploadFromDevice })]
												}),
												avatarUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setAvatarUrl(""),
													className: "px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.removeImage })]
												})
											]
										})]
									})
								]
							}),
							saveError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2",
								children: saveError
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: closeEditor,
									className: "px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: t.cancel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: saving || uploadingPhoto,
									className: "px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer",
									children: saving ? t.photoProcessing : t.save
								})]
							})
						]
					})]
				})
			}),
			passwordOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4",
				onClick: closePasswordModal,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-white dark:bg-[#181F29] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden",
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display font-bold text-lg text-slate-900 dark:text-white",
							children: t.changePasswordTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: closePasswordModal,
							className: "w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handlePasswordSubmit,
						className: "p-5 space-y-3.5",
						children: [
							passMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `p-3 rounded-lg text-xs border ${passMsg.type === "ok" ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 text-emerald-700 dark:text-emerald-300" : "bg-red-50 dark:bg-red-950/40 border-red-200 text-red-700 dark:text-red-300"}`,
								children: passMsg.text
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.currentPassword
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								value: currPass,
								onChange: (e) => setCurrPass(e.target.value),
								required: true,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.newPassword
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								value: newPass,
								onChange: (e) => setNewPass(e.target.value),
								minLength: 6,
								required: true,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1",
								children: t.confirmNewPassword
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								value: confirmPass,
								onChange: (e) => setConfirmPass(e.target.value),
								minLength: 6,
								required: true,
								className: "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1877F2]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: closePasswordModal,
									className: "px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer",
									children: t.cancel
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: updatingPass,
									className: "px-5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer",
									children: t.updatePasswordBtn
								})]
							})
						]
					})]
				})
			}),
			lightboxPhoto && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLightbox, {
				src: lightboxPhoto.src,
				alt: lightboxPhoto.alt,
				authorName: viewedProfile.displayName,
				authorAvatar: viewedProfile.avatarUrl,
				saveLabel: t.savePhoto,
				savingLabel: t.savingPhoto,
				savedLabel: t.photoSaved,
				closeLabel: t.close,
				onClose: closePhotoLightbox
			})
		]
	});
}
export { ProfileView };
