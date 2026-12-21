'use client'

import { useWriteStore } from '../../stores/write-store'
import { TagInput } from '../ui/tag-input'
import { Input, Textarea } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { DateTimePicker } from '@/components/ui/date-time-picker'

export function MetaSection() {
	const { form, updateForm, mode } = useWriteStore()

	return (
		<div className='space-y-3.5'>
			<div>
				<label className='text-secondary mb-1.5 block text-xs font-medium'>链接标识（Slug）</label>
				<Input
					type='text'
					placeholder='例如：my-first-post'
					value={form.slug}
					disabled={mode === 'edit'}
					onChange={e => updateForm({ slug: e.target.value })}
				/>
			</div>

			<div>
				<label className='text-secondary mb-1.5 block text-xs font-medium'>文章摘要</label>
				<Textarea placeholder='为这篇文章写一段简短摘要' rows={2} value={form.summary} onChange={e => updateForm({ summary: e.target.value })} />
			</div>

			<div>
				<label className='text-secondary mb-1.5 block text-xs font-medium'>标签</label>
				<TagInput tags={form.tags} onChange={tags => updateForm({ tags })} />
			</div>

			<div>
				<label className='text-secondary mb-1.5 block text-xs font-medium'>发布时间</label>
				<DateTimePicker value={form.date} onChange={date => updateForm({ date })} />
			</div>

			<div className='flex items-center justify-between gap-3 rounded-xl border border-black/5 bg-white/50 px-3.5 py-2.5'>
				<div>
					<div className='text-primary text-xs font-medium'>隐藏文章</div>
					<div className='text-secondary text-[11px]'>仅导入密钥后可见</div>
				</div>
				<Switch checked={form.hidden || false} onChange={hidden => updateForm({ hidden })} size='sm' ariaLabel='隐藏文章' />
			</div>
		</div>
	)
}
