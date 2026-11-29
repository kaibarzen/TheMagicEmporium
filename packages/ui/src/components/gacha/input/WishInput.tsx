import type { GachaItem5e, WishFlag } from "@tme/shared/src/types/GachaItem5e";
import { AnimatePresence, motion, useAnimate } from "framer-motion";
import { observer } from "mobx-react-lite";
import type { JSX } from "react";
import { useCallback, useState } from "react";
import type { AvailableWish } from "../../../context/gacha/library/Inventory";
import { useGachaContext } from "../../../context/gacha/useGachaContext";
import { buildItemEffects } from "../effects/buildItemEffects";
import styles from "./EnvelopeInput.module.css";
import { computeOrbitPosition, ORBIT_RADIUS, SVG_HALF } from "./orbitGeometry";
import { Tooltip } from "./Tooltip";

const LOCK_PATH =
	"M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z";

interface WishInputProps {
	index: number;
}

export const WishInput = observer((props: WishInputProps): JSX.Element => {
	const context = useGachaContext();
	const [hoveredId, setHoveredId] = useState<string | null>(null);
	const [tileRef, animateTile] = useAnimate<HTMLDivElement>();

	const open = context.inventory.isWishSelectOpen[props.index];
	const closed = !context.isWishSlotOpen(props.index);
	const selected = context.inventory.getWish(props.index);
	const all = context.inventory.getAvailableWishes(props.index);

	const hoveredWish =
		hoveredId !== null
			? (all.find((w) => w.item.id === hoveredId) ?? null)
			: null;
	const hoveredIndex =
		hoveredWish !== null
			? all.findIndex((w) => w.item.id === hoveredWish.item.id)
			: -1;
	const hoveredPos =
		hoveredIndex !== -1 ? computeOrbitPosition(hoveredIndex, all.length) : null;

	const handleTileClick = useCallback((): void => {
		if (closed) {
			return;
		}
		context.inventory.clearPreview();
		context.inventory.isWishSelectOpen[props.index] =
			!context.inventory.isWishSelectOpen[props.index];
	}, [all.length, closed]);

	const handleSelect = useCallback(
		(wish: GachaItem5e<WishFlag>): void => {
			context.inventory.setWish(props.index, wish);
			context.inventory.isWishSelectOpen[props.index] = false;
			animateTile(
				tileRef.current,
				{ scale: [1, 1.1, 1] },
				{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] },
			);
			animateTile(
				tileRef.current,
				{ filter: ["brightness(1)", "brightness(2)", "brightness(1)"] },
				{ duration: 0.5, times: [0, 0.15, 1], ease: "easeOut", delay: 0.1 },
			).then(() => {
				if (tileRef.current) {
					tileRef.current.style.transform = "";
					tileRef.current.style.filter = "";
				}
			});
		},
		[context.inventory, props.index, animateTile, tileRef],
	);

	const handleClose = useCallback((): void => {
		context.inventory.clearPreview();
		context.inventory.isWishSelectOpen[props.index] = false;
	}, []);

	return (
		<div className={`${styles.wrapper} ${open ? styles.wrapperOpen : ""}`}>
			<AnimatePresence>
				{open && (
					<motion.div
						className={styles.backdrop}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.15 }}
						onClick={handleClose}
					/>
				)}
			</AnimatePresence>

			<div className={styles.orbitContainer}>
				<AnimatePresence>
					{open && (
						<motion.svg
							className={styles.ringSvg}
							viewBox={`${-SVG_HALF} ${-SVG_HALF} ${SVG_HALF * 2} ${SVG_HALF * 2}`}
							width={SVG_HALF * 2}
							height={SVG_HALF * 2}
							style={{
								top: `-${SVG_HALF}px`,
								left: `-${SVG_HALF}px`,
							}}
						>
							<motion.circle
								cx={0}
								cy={0}
								r={ORBIT_RADIUS}
								fill="none"
								stroke="rgba(212, 166, 74, 0.4)"
								strokeWidth={1}
								transform="rotate(-90)"
								initial={{ pathLength: 0, opacity: 0 }}
								animate={{ pathLength: 1, opacity: 1 }}
								exit={{ pathLength: 0, opacity: 0 }}
								transition={{ duration: 0.5, ease: "easeInOut" }}
							/>
						</motion.svg>
					)}
				</AnimatePresence>

				<AnimatePresence>
					{open &&
						all.map((wish: AvailableWish, i) => {
							const position = computeOrbitPosition(i, all.length);
							const x = position.x;
							const y = position.y;
							const isSelected = wish.item.id === selected?.id;
							return (
								<motion.div
									key={wish.item.id}
									className={`${styles.orbitItem} ${isSelected ? styles.orbitItemSelected : ""} ${wish.locked ? styles.orbitItemDisabled : ""}`}
									initial={{ x, y, scale: 0, opacity: 0 }}
									animate={{ x, y, scale: 1, opacity: 1 }}
									exit={{
										x,
										y,
										scale: 0,
										opacity: 0,
										transition: {
											type: "spring",
											stiffness: 500,
											damping: 35,
											delay: (all.length - 1 - i) * 0.03,
										},
									}}
									transition={{
										type: "spring",
										stiffness: 360,
										damping: 28,
										mass: 0.7,
										delay: i * 0.06,
									}}
									whileHover={
										wish.locked
											? {}
											: {
													scale: 1.1,
													transition: {
														type: "spring",
														stiffness: 500,
														damping: 26,
													},
												}
									}
									onHoverStart={() => {
										if (!wish.locked) {
											setHoveredId(wish.item.id);
											context.inventory.previewWish(props.index, wish.item);
										}
									}}
									onHoverEnd={() => {
										setHoveredId(null);
										context.inventory.clearPreview();
									}}
									onClick={(e) => {
										e.stopPropagation();
										if (!wish.locked) {
											if (isSelected) {
												context.inventory.setWish(props.index, null);
												context.inventory.isWishSelectOpen[props.index] = false;
											} else {
												handleSelect(wish.item);
											}
										}
									}}
								>
									<div className={styles.orbitThumb}>
										<img
											className={styles.orbitImage}
											src={wish.item.img}
											alt={wish.item.name}
										/>
										{isSelected && !wish.locked && (
											<div className={styles.orbitClearOverlay}>
												<span className={styles.orbitClearX}>✕</span>
											</div>
										)}
										<AnimatePresence>
											{wish.locked && (
												<motion.div
													className={styles.lockOverlay}
													initial={{ opacity: 0 }}
													animate={{ opacity: 1 }}
													exit={{ opacity: 0 }}
													transition={{
														duration: 0.2,
														ease: "easeOut",
													}}
												>
													<svg
														className={styles.lockIcon}
														viewBox="0 0 24 24"
														fill="currentColor"
														aria-hidden="true"
													>
														<path d={LOCK_PATH} />
													</svg>
												</motion.div>
											)}
										</AnimatePresence>
										<span className={styles.orbitQuantity}>
											×{wish.item.system.quantity}
										</span>
									</div>
									<span className={styles.orbitName}>{wish.item.name}</span>
								</motion.div>
							);
						})}
				</AnimatePresence>

				<AnimatePresence>
					{open && hoveredWish !== null && hoveredPos !== null && (
						<Tooltip
							key={`${hoveredWish.item.id}-tooltip`}
							name={hoveredWish.item.name}
							description={hoveredWish.item.system.description.value}
							quantity={hoveredWish.item.system.quantity}
							effects={buildItemEffects(hoveredWish.item)}
							position={hoveredPos}
							scaleFactor={1.3}
						/>
					)}
				</AnimatePresence>
			</div>
			<motion.div
				ref={tileRef}
				className={`${styles.root} ${open ? styles.rootOpen : ""} ${closed ? styles.rootClosed : ""}`}
				onClick={handleTileClick}
				aria-disabled={closed}
				initial="rest"
				whileHover={closed ? undefined : "hover"}
				variants={{
					rest: { scale: 1 },
					hover: {
						scale: 1.05,
						transition: { type: "spring", stiffness: 350, damping: 28 },
					},
				}}
			>
				<motion.div
					className={styles.shimmer}
					variants={{
						rest: { x: "-100%" },
						hover: {
							x: "160%",
							transition: { duration: 0.6, ease: "easeOut" },
						},
					}}
				/>
				<div className={`${styles.corner} ${styles.cornerTL}`} />
				<div className={`${styles.corner} ${styles.cornerTR}`} />
				<div className={`${styles.corner} ${styles.cornerBL}`} />
				<div className={`${styles.corner} ${styles.cornerBR}`} />
				<AnimatePresence>
					{selected && (
						<motion.div
							key={selected.id}
							className={styles.selectedContent}
							exit={{ opacity: 0, scale: 1.06, filter: "blur(3px)" }}
							transition={{ duration: 0.28, ease: "easeIn" }}
						>
							<motion.img
								className={styles.selectedImage}
								src={selected.img}
								alt={selected.name}
								initial={{ opacity: 0 }}
								animate={{ opacity: 0.85 }}
								transition={{ duration: 0.35, ease: "easeOut" }}
							/>
							<div className={styles.selectedOverlay}>
								<span className={styles.selectedLabel}>{selected.name}</span>
							</div>
							<span className={styles.selectedQuantity}>
								×{selected.system.quantity}
							</span>
						</motion.div>
					)}
				</AnimatePresence>
				{!selected && (
					<div className={styles.iconWrap}>
						{closed ? (
							<svg
								className={styles.closedIcon}
								viewBox="0 0 24 24"
								fill="currentColor"
								aria-label="Wish slot closed"
							>
								<path d={LOCK_PATH} />
							</svg>
						) : (
							<span className={styles.icon}>✦</span>
						)}
					</div>
				)}
			</motion.div>
		</div>
	);
});
