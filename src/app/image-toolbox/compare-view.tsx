import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { X } from 'lucide-react'
import { formatBytes, type ImageItem } from './utils'

export function CompareView({ item, label, onClose }: { item: ImageItem; label: string; onClose: () => void }) {
	const [pos, setPos] = useState(50)
	const ref = useRef<HTMLDivElement>(null)
	const draggingRef = useRef(false)

	const update = (e: ReactPointerEvent) => {
		const rect = ref.current?.getBoundingClientRect()
		if (!rect) return
		setPos(Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)))
	}

	return (
		<div className='flex flex-col items-center gap-3' onClick={e => e.stopPropagation()}>
			<div className='text-secondary flex w-full items-center justify-between gap-6 text-xs'>
				<span>原图 · {formatBytes(item.file.size)}</span>
				<span>拖动滑块对比</span>
				<span>
					{label} · {formatBytes(item.result!.size)}
				</span>
			</div>
			<div
				ref={ref}
				onPointerDown={e => {
					draggingRef.current = true
					e.currentTarget.setPointerCapture(e.pointerId)
					update(e)
				}}
				onPointerMove={e => draggingRef.current && update(e)}
				onPointerUp={() => (draggingRef.current = false)}
				className='relative cursor-ew-resize touch-none overflow-hidden rounded-xl bg-white select-none'
				style={{ aspectRatio: `${item.width} / ${item.height}`, maxHeight: '75vh', maxWidth: '90vw', height: `min(75vh, 90vw * ${item.height / item.width})` }}>
				<img src={item.result!.url} alt='converted' className='absolute inset-0 h-full w-full object-contain' draggable={false} />
				<img
					src={item.preview}
					alt='original'
					className='absolute inset-0 h-full w-full object-contain'
					style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
					draggable={false}
				/>
				<div className='absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_rgba(0,0,0,0.4)]' style={{ left: `${pos}%` }}>
					<div className='absolute top-1/2 left-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-black/30 backdrop-blur' />
				</div>
			</div>
			<button onClick={onClose} className='text-secondary flex items-center gap-1 text-xs hover:text-primary'>
				<X className='h-3.5 w-3.5' /> 关闭 (Esc)
			</button>
		</div>
	)
}
