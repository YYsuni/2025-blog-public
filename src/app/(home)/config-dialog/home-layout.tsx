'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Move, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useConfigStore, type CardStyles } from '@/stores/config-store'
import { useLayoutEditStore } from '../stores/layout-edit-store'
import cardStylesDefault from '@/config/card-styles-default.json'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const CARD_META: Record<string, { label: string; desc: string }> = {
	artCard: { label: '首图卡片', desc: '首页展示的主视觉插画' },
	hiCard: { label: '中心问候', desc: '头像与欢迎语核心卡片' },
	clockCard: { label: '时钟', desc: '实时数字时钟卡片' },
	calendarCard: { label: '日历', desc: '当月日期日历卡片' },
	musicCard: { label: '音乐播放器', desc: '全局悬浮背景音乐卡片' },
	socialButtons: { label: '社交联系', desc: 'GitHub、邮箱等外链按钮' },
	shareCard: { label: '推荐分享', desc: '精选好物快捷入口' },
	articleCard: { label: '最新文章', desc: '最近一篇博客预览卡片' },
	writeButtons: { label: '写作入口', desc: '快速新建文章与配置按钮' },
	navCard: { label: '导航菜单', desc: '站点主导航卡片' },
	likePosition: { label: '点赞按钮', desc: '首页互动点赞挂件' },
	beianCard: { label: '备案信息', desc: '底部 ICP 备案展示' }
}

interface HomeLayoutProps {
	cardStylesData: CardStyles
	setCardStylesData: React.Dispatch<React.SetStateAction<CardStyles>>
	onClose?: () => void
}

export function HomeLayout({ cardStylesData, setCardStylesData, onClose }: HomeLayoutProps) {
	const { setCardStyles } = useConfigStore()
	const startEditing = useLayoutEditStore(state => state.startEditing)
	const editing = useLayoutEditStore(state => state.editing)
	const [expandedKey, setExpandedKey] = useState<string | null>(null)

	const handleStartManualLayout = () => {
		setCardStyles(cardStylesData)
		startEditing()
		onClose?.()
	}

	const handleResetAll = () => {
		setCardStylesData(cardStylesDefault as unknown as CardStyles)
		setExpandedKey(null)
	}

	const handleResetCardOffset = (key: string) => {
		const def = (cardStylesDefault as Record<string, any>)[key]
		setCardStylesData(prev => ({
			...prev,
			[key]: {
				...prev[key as keyof CardStyles],
				offsetX: def?.offsetX ?? null,
				offsetY: def?.offsetY ?? null
			}
		}))
	}

	const updateField = (key: string, field: string, value: number | boolean | null) => {
		setCardStylesData(prev => ({
			...prev,
			[key]: {
				...prev[key as keyof CardStyles],
				[field]: value
			}
		}))
	}

	return (
		<div className='space-y-4'>
			{/* Primary visual layout action banner */}
			<div className='flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
				<div>
					<div className='text-primary text-sm font-medium'>可视化拖拽排版</div>
					<div className='mt-0.5 text-xs text-slate-500'>推荐直接在主页拖拽卡片位置，下方可快速开关显示或展开微调尺寸</div>
				</div>
				<div className='flex shrink-0 items-center gap-2'>
					<button
						type='button'
						onClick={handleResetAll}
						className='inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50'>
						<RotateCcw className='h-3.5 w-3.5' />
						恢复默认
					</button>
					<button
						type='button'
						onClick={handleStartManualLayout}
						disabled={editing}
						className='brand-btn inline-flex items-center gap-1.5 px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50'>
						<Move className='h-3.5 w-3.5' />
						{editing ? '主页正在编辑中' : '进入主页拖拽'}
					</button>
				</div>
			</div>

			{/* Clean card list with collapsible fine-tune controls */}
			<div className='space-y-2'>
				{Object.entries(cardStylesData).map(([key, cardStyle]: [string, any]) => {
					const meta = CARD_META[key] ?? { label: key.replace(/([A-Z])/g, ' $1').trim(), desc: '' }
					const enabled = cardStyle.enabled ?? true
					const hasCustomOffset = cardStyle.offsetX !== null || cardStyle.offsetY !== null
					const isExpanded = expandedKey === key

					return (
						<div
							key={key}
							className={cn(
								'overflow-hidden rounded-xl border transition-colors',
								enabled
									? 'border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.02)]'
									: 'border-slate-200/60 bg-slate-100/70 opacity-75'
							)}>
							<div className='flex items-center justify-between gap-3 px-3.5 py-2.5'>
								<div className='min-w-0 flex-1'>
									<div className='flex items-center gap-2'>
										<span className='text-primary text-sm font-medium'>{meta.label}</span>
										{hasCustomOffset && (
											<span className='bg-brand/12 text-brand rounded-md px-1.5 py-0.5 text-[10px] font-medium'>
												已偏移 ({cardStyle.offsetX ?? 0}, {cardStyle.offsetY ?? 0})
											</span>
										)}
									</div>
									{meta.desc && <div className='text-secondary mt-0.5 truncate text-xs'>{meta.desc}</div>}
								</div>

								<div className='flex shrink-0 items-center gap-2'>
									{hasCustomOffset && (
										<button
											type='button'
											onClick={() => handleResetCardOffset(key)}
											title='恢复该卡片默认位置'
											className='text-secondary hover:text-brand rounded-lg px-2 py-1 text-xs transition-colors hover:bg-black/5'>
											归位
										</button>
									)}

									<button
										type='button'
										onClick={() => setExpandedKey(prev => (prev === key ? null : key))}
										className={cn(
											'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs transition-colors',
											isExpanded ? 'bg-brand/12 text-brand font-medium' : 'text-secondary hover:bg-black/5 hover:text-primary'
										)}>
										<SlidersHorizontal className='h-3 w-3' />
										微调
									</button>

									<Switch
										checked={enabled}
										onChange={checked => updateField(key, 'enabled', checked)}
										size='sm'
										ariaLabel={`启用 ${meta.label}`}
									/>
								</div>
							</div>

							<AnimatePresence initial={false}>
								{isExpanded && (
									<motion.div
										initial={{ height: 0, opacity: 0 }}
										animate={{ height: 'auto', opacity: 1 }}
										exit={{ height: 0, opacity: 0 }}
										transition={{ duration: 0.18, ease: 'easeOut' }}
										className='overflow-hidden'>
										<div className='grid grid-cols-2 gap-2.5 border-t border-black/5 bg-black/[0.015] px-3.5 py-3 sm:grid-cols-5'>
											{cardStyle.width !== undefined && (
												<div>
													<label className='text-secondary mb-1 block text-[11px]'>宽度 (px)</label>
													<Input
														type='number'
														value={cardStyle.width}
														onChange={e => updateField(key, 'width', parseInt(e.target.value, 10) || 0)}
														className='no-spinner px-2.5 py-1.5 text-xs'
													/>
												</div>
											)}

											{cardStyle.height !== undefined && (
												<div>
													<label className='text-secondary mb-1 block text-[11px]'>高度 (px)</label>
													<Input
														type='number'
														value={cardStyle.height}
														onChange={e => updateField(key, 'height', parseInt(e.target.value, 10) || 0)}
														className='no-spinner px-2.5 py-1.5 text-xs'
													/>
												</div>
											)}

											<div>
												<label className='text-secondary mb-1 block text-[11px]'>入场顺序</label>
												<Input
													type='number'
													value={cardStyle.order}
													onChange={e => updateField(key, 'order', parseInt(e.target.value, 10) || 0)}
													className='px-2.5 py-1.5 text-xs'
												/>
											</div>

											<div>
												<label className='text-secondary mb-1 block text-[11px]'>横向偏移 X</label>
												<Input
													type='number'
													value={cardStyle.offsetX ?? ''}
													placeholder='默认'
													onChange={e => updateField(key, 'offsetX', e.target.value === '' ? null : parseInt(e.target.value, 10) || 0)}
													className='no-spinner px-2.5 py-1.5 text-xs'
												/>
											</div>

											<div>
												<label className='text-secondary mb-1 block text-[11px]'>纵向偏移 Y</label>
												<Input
													type='number'
													value={cardStyle.offsetY ?? ''}
													placeholder='默认'
													onChange={e => updateField(key, 'offsetY', e.target.value === '' ? null : parseInt(e.target.value, 10) || 0)}
													className='no-spinner px-2.5 py-1.5 text-xs'
												/>
											</div>
										</div>
									</motion.div>
								)}
							</AnimatePresence>
						</div>
					)
				})}
			</div>
		</div>
	)
}
